'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_PROGRESS_FOR_LESSON, GQL_SAVE_PROGRESS } from '@/bootcamp/lib/graphql-operations';
import { loadYoutubeIframeApi } from '@/bootcamp/lib/load-youtube-iframe-api';

/** Match backend `VIDEO_COMPLETION_TIMESTAMP_MARGIN_SEC`. */
const THRESHOLD_FLUSH_MARGIN_SEC = 2;
const DEBOUNCED_POST_MS = 2500;
const SAFETY_INTERVAL_MS = 20_000;
const TIME_POLL_MS = 500;
/** If the player never reaches onReady (network, blocker, etc.). */
const LOADING_WATCHDOG_MS = 45_000;

type Props = {
  lessonId: string;
  youtubeVideoId: string;
  title?: string;
  videoCompletionAtSeconds?: number | null;
};

type PlayerPhase = 'loading' | 'ready' | 'error';

type ErrorCopy = { title: string; hint: string };

function canReportProgress(): boolean {
  if (typeof document === 'undefined') return true;
  return document.visibilityState === 'visible';
}

function messageForYoutubeIframeError(code: number): ErrorCopy {
  switch (code) {
    case 2:
      return {
        title: 'Video not found',
        hint: 'The video ID looks invalid.',
      };
    case 100:
      return {
        title: 'Video unavailable',
        hint: 'It may have been removed, deleted, or made private.',
      };
    case 101:
    case 150:
      return {
        title: 'Playback not allowed here',
        hint: 'The video owner does not allow embedding on this site.',
      };
    case 5:
      return {
        title: 'Player error',
        hint: 'The player hit a technical error.',
      };
    default:
      return {
        title: 'Unable to play the video',
        hint: 'Check your connection or try again later.',
      };
  }
}

function VideoErrorFallback({
  title,
  hint,
  supportUrl,
}: ErrorCopy & { supportUrl: string | null }) {
  return (
    <div className="w-full max-w-[960px] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="relative aspect-video w-full bg-zinc-100">
        <Image
          src="/video-unavailable.svg"
          alt="Illustration: video player unavailable"
          fill
          className="object-cover object-center"
          sizes="(max-width: 960px) 100vw, 960px"
          priority={false}
        />
      </div>
      <div className="space-y-3 p-4 text-center sm:p-6">
        <h3 className="text-base font-semibold text-zinc-950 sm:text-lg">{title}</h3>
        <p className="text-sm leading-relaxed text-zinc-600">{hint}</p>
        {supportUrl ? (
          <p className="pt-1">
            <a
              href={supportUrl}
              className="text-sm font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
              rel={supportUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              Contact support
            </a>
          </p>
        ) : (
          <p className="text-xs text-zinc-500">
            If you are unsure, contact your training administrator.
          </p>
        )}
      </div>
    </div>
  );
}

export default function LessonYoutubeWithProgress({
  lessonId,
  youtubeVideoId,
  title,
  videoCompletionAtSeconds,
}: Props) {
  const containerId = useMemo(
    () => `yt-embed-${lessonId.replace(/[^a-z0-9]/gi, '')}`,
    [lessonId],
  );

  const supportUrl = useMemo(() => {
    const u = process.env.NEXT_PUBLIC_SUPPORT_URL?.trim();
    return u && u.length > 0 ? u : null;
  }, []);

  const [userId, setUserId] = useState<string | null>(null);
  const [phase, setPhase] = useState<PlayerPhase>('loading');
  const [errorCopy, setErrorCopy] = useState<ErrorCopy | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const phaseRef = useRef<PlayerPhase>('loading');
  const latestTimeRef = useRef(0);
  const latestDurationRef = useRef(0);
  const resumePositionRef = useRef<number | null>(null);
  const hasAppliedResumeRef = useRef(false);
  const thresholdFlushDoneRef = useRef(false);
  const inViewRef = useRef(true);
  const shouldReportRef = useRef(true);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const ac = new AbortController();
    fetchMe(ac.signal)
      .then((me) => setUserId(me.user?.id ?? null))
      .catch(() => setUserId(null));
    return () => ac.abort();
  }, []);

  useEffect(() => {
    graphqlJson<{ progressForLesson: { lastPosition?: number | null } | null }>(
      GQL_PROGRESS_FOR_LESSON,
      { lessonId, ...(userId ? { userId } : {}) },
    )
      .then((data) => {
        const progress = data.progressForLesson;
        const lastPosition = Number(progress?.lastPosition ?? 0);
        if (Number.isFinite(lastPosition) && lastPosition > 0) {
          resumePositionRef.current = lastPosition;
        }
      })
      .catch(() => {});
  }, [lessonId, userId]);

  useEffect(() => {
    thresholdFlushDoneRef.current = false;
    hasAppliedResumeRef.current = false;
  }, [lessonId, videoCompletionAtSeconds, youtubeVideoId]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const syncFlags = () => {
      shouldReportRef.current = inViewRef.current && canReportProgress();
    };

    const obs = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        inViewRef.current = !!e?.isIntersecting && (e.intersectionRatio ?? 0) >= 0.15;
        syncFlags();
      },
      { threshold: [0, 0.15, 0.5] },
    );
    obs.observe(el);

    const onVis = () => syncFlags();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let debounceTimer: number | undefined;
    let safetyTimer: number | undefined;
    let pollTimer: number | undefined;

    function bumpToError(copy: ErrorCopy) {
      if (cancelled) return;
      phaseRef.current = 'error';
      clearTimeout(watchdogTimerId);
      clearTimeout(debounceTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (safetyTimer) clearInterval(safetyTimer);
      pollTimer = undefined;
      safetyTimer = undefined;
      try {
        playerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
      setErrorCopy(copy);
      setPhase('error');
    }

    const watchdogTimerId = window.setTimeout(() => {
      if (cancelled || phaseRef.current !== 'loading') return;
      bumpToError({
        title: 'Loading is taking too long',
        hint: 'The video could not start. Check your network or a content blocker.',
      });
    }, LOADING_WATCHDOG_MS);

    const clearWatchdog = () => {
      clearTimeout(watchdogTimerId);
    };

    phaseRef.current = 'loading';
    // Avoid setState directly inside effect body (eslint react-hooks/set-state-in-effect).
    window.setTimeout(() => {
      if (cancelled) return;
      setPhase('loading');
      setErrorCopy(null);
    }, 0);

    const postProgress = (opts?: { force?: boolean }) => {
      if (!opts?.force && !shouldReportRef.current) return;

      const currentTime = latestTimeRef.current;
      const duration = latestDurationRef.current;
      const progressPercent = duration > 0 ? currentTime / duration : 0;

      void graphqlJson<{ saveProgress: { isCompleted?: boolean } | null }>(GQL_SAVE_PROGRESS, {
        lessonId,
        progressPercent,
        lastPosition: currentTime,
        ...(userId ? { userId } : {}),
      })
        .then((data) => {
          if (data.saveProgress?.isCompleted && typeof window !== 'undefined') {
            window.dispatchEvent(new Event('tp-lesson-progress'));
          }
        })
        .catch(() => {});
    };

    const schedulePost = () => {
      clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        postProgress();
      }, DEBOUNCED_POST_MS);
    };

    const maybeFlushNearTimestamp = (currentTime: number) => {
      if (videoCompletionAtSeconds == null || !Number.isFinite(videoCompletionAtSeconds)) return;
      if (thresholdFlushDoneRef.current) return;
      if (
        currentTime >=
        Math.max(0, videoCompletionAtSeconds - THRESHOLD_FLUSH_MARGIN_SEC)
      ) {
        thresholdFlushDoneRef.current = true;
        clearTimeout(debounceTimer);
        postProgress({ force: true });
      }
    };

    const syncFromPlayer = (p: YTPlayer) => {
      try {
        const t = p.getCurrentTime();
        const d = p.getDuration();
        if (Number.isFinite(t)) latestTimeRef.current = t;
        if (Number.isFinite(d) && d > 0) latestDurationRef.current = d;
        maybeFlushNearTimestamp(latestTimeRef.current);
        schedulePost();
      } catch {
        /* ignore */
      }
    };

    const flushPause = () => {
      clearTimeout(debounceTimer);
      // Always force-save on pause/end so completion isn’t dropped when the player
      // is slightly off-screen or the tab was in background during debounce.
      postProgress({ force: true });
    };

    void loadYoutubeIframeApi()
      .then(() => {
        if (cancelled) return;
        if (!window.YT?.Player) {
          clearWatchdog();
          bumpToError({
            title: 'YouTube player unavailable',
            hint: 'The player API could not be loaded.',
          });
          return;
        }

        playerRef.current?.destroy();
        playerRef.current = null;

        const YT = window.YT;
        const PS = YT.PlayerState;

        playerRef.current = new YT.Player(containerId, {
          videoId: youtubeVideoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
          },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              clearWatchdog();
              phaseRef.current = 'ready';
              const p = e.target;
              try {
                const d = p.getDuration();
                if (Number.isFinite(d) && d > 0) {
                  latestDurationRef.current = d;
                }
                if (!hasAppliedResumeRef.current) {
                  const resumeTo = resumePositionRef.current;
                  if (resumeTo && resumeTo > 0) {
                    p.seekTo(Math.min(resumeTo, Math.max(0, d - 0.5)), true);
                    hasAppliedResumeRef.current = true;
                  }
                }
                syncFromPlayer(p);
              } catch {
                /* ignore */
              }
              setPhase('ready');
            },
            onStateChange: (e) => {
              const p = e.target;
              syncFromPlayer(p);
              if (e.data === PS.PAUSED || e.data === PS.ENDED) {
                flushPause();
              }
            },
            onError: (e) => {
              if (cancelled) return;
              const copy = messageForYoutubeIframeError(e.data);
              bumpToError(copy);
            },
          },
        });

        pollTimer = window.setInterval(() => {
          const p = playerRef.current;
          if (!p || cancelled) return;
          try {
            if (p.getPlayerState() === PS.PLAYING) {
              syncFromPlayer(p);
            }
          } catch {
            /* ignore */
          }
        }, TIME_POLL_MS);

        safetyTimer = window.setInterval(() => {
          postProgress();
        }, SAFETY_INTERVAL_MS);
      })
      .catch(() => {
        if (cancelled) return;
        clearWatchdog();
        bumpToError({
          title: 'Connection failed',
          hint: 'Loading YouTube failed (network or blocked script).',
        });
      });

    return () => {
      cancelled = true;
      clearWatchdog();
      clearTimeout(debounceTimer);
      if (safetyTimer) clearInterval(safetyTimer);
      if (pollTimer) clearInterval(pollTimer);
      try {
        playerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
    };
  }, [lessonId, userId, youtubeVideoId, videoCompletionAtSeconds, containerId]);

  return (
    <div ref={wrapRef} className="w-full max-w-[960px] space-y-3">
      <p className="sr-only">{title ? `Video: ${title}` : 'Lesson video'}</p>

      {phase === 'error' && errorCopy ? (
        <VideoErrorFallback {...errorCopy} supportUrl={supportUrl} />
      ) : (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-zinc-950 ring-1 ring-zinc-200">
          <div id={containerId} className="h-full w-full" />
          {phase === 'loading' ? (
            <div
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-zinc-950/92 px-6 text-center"
              role="status"
              aria-live="polite"
              aria-busy="true"
            >
              <span
                className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-500 border-t-amber-400"
                aria-hidden
              />
              <p className="text-sm font-medium text-zinc-100">Loading video…</p>
              <p className="max-w-sm text-xs text-zinc-400">
                If nothing appears, check your connection or disable blockers for this site.
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
