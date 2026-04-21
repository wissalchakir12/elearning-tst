'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { fetchMe, logout } from '@/bootcamp/lib/auth';
import { fetchMeProfile } from '@/bootcamp/lib/me';
import { ConfirmProvider } from '@/bootcamp/components/ConfirmDialogProvider';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthShell = pathname === '/bootcamp/login';

  const [showManageContent, setShowManageContent] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string | null>(null);
  const [profileInitial, setProfileInitial] = useState<string>('U');

  useEffect(() => {
    if (isAuthShell) {
      window.setTimeout(() => setShowManageContent(false), 0);
      return;
    }

    let cancelled = false;
    fetchMe()
      .then((data) => {
        if (cancelled) return;
        window.setTimeout(() => {
          if (!cancelled) setShowManageContent(data.user?.role === 'ADMIN');
        }, 0);
      })
      .catch(() => {
        if (cancelled) return;
        window.setTimeout(() => {
          if (!cancelled) setShowManageContent(false);
        }, 0);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthShell, pathname]);

  useEffect(() => {
    if (isAuthShell) return;
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setProfileAvatarUrl(null);
    }, 0);
    void fetchMeProfile()
      .then((p) => {
        if (cancelled) return;
        setProfileAvatarUrl(p.avatarUrl ?? null);
        const base = (p.fullName ?? '').trim();
        const init = base
          ? base
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((x) => x[0] ?? '')
              .join('')
              .toUpperCase()
          : (p.email.trim()[0] ?? 'U').toUpperCase();
        setProfileInitial(init || 'U');
      })
      .catch(() => {
        if (!cancelled) {
          setProfileAvatarUrl(null);
          setProfileInitial('U');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthShell, pathname]);

  const onLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push('/bootcamp/login');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }, [router]);

  if (isAuthShell) {
    return <ConfirmProvider>{children}</ConfirmProvider>;
  }

  const isAdminShell = pathname.startsWith('/bootcamp/admin');

  return (
    <ConfirmProvider>
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-zinc-950/90">
        <div
          className={[
            'mx-auto flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8',
            isAdminShell ? 'max-w-none' : 'max-w-6xl',
          ].join(' ')}
        >
          <Link
            href="/bootcamp"
            className="transform-gpu text-sm font-semibold tracking-tight text-zinc-950 transition-transform hover:scale-105 dark:text-zinc-100 sm:text-base"
          >
            AI Engineering Bootcamp
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <Link
              href="/bootcamp/profile"
              aria-label="Profile"
              className="inline-flex h-9 w-9 transform-gpu items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-white shadow-sm transition hover:scale-105 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              {profileAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profileAvatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{profileInitial}</span>
              )}
            </Link>
            {showManageContent && !isAdminShell ? (
              <Link
                href="/bootcamp/admin/users"
                className="transform-gpu text-sm font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-2 transition-transform hover:scale-105 hover:text-zinc-950 dark:text-zinc-300 dark:decoration-zinc-600 dark:hover:text-white"
              >
                Admin
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void onLogout()}
              disabled={loggingOut}
              className="transform-gpu inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-primary/20 transition hover:brightness-[0.95] hover:scale-[1.03] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingOut ? 'Signing out…' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <main
        className={[
          'mx-auto w-full flex-1',
          isAdminShell
            ? 'max-w-none px-0 py-0'
            : 'max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8',
        ].join(' ')}
      >
        {isAdminShell ? (
          children
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/80 sm:p-6">
            {children}
          </div>
        )}
      </main>
    </ConfirmProvider>
  );
}
