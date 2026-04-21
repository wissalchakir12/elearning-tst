'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export type ConfirmTone = 'danger' | 'warning' | 'neutral';

export type ConfirmOptions = {
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  /** Omit for default “cannot be undone”. Pass null to hide. Pass JSX for a custom note. */
  footerNote?: ReactNode | null;
};

type Pending = ConfirmOptions & { resolve: (value: boolean) => void };

const ConfirmContext = createContext<((opts: ConfirmOptions) => Promise<boolean>) | null>(null);

function toneIcon(tone: ConfirmTone) {
  const wrap = 'flex h-12 w-12 items-center justify-center rounded-2xl';
  if (tone === 'danger') {
    return (
      <div
        className={`${wrap} bg-gradient-to-br from-red-50 to-orange-50 ring-1 ring-red-100/80`}
        aria-hidden
      >
        <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m12 .652c1.086 0 2.029.682 2.433 1.661m.095.474c.128.684.161 1.387.095 2.085M5.76 5.79l-.048-.398A2.25 2.25 0 017.768 3h8.464a2.25 2.25 0 012.156 2.392l-.048.398"
          />
        </svg>
      </div>
    );
  }
  if (tone === 'warning') {
    return (
      <div
        className={`${wrap} bg-gradient-to-br from-amber-50 to-orange-50 ring-1 ring-amber-100/80`}
        aria-hidden
      >
        <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`${wrap} bg-gradient-to-br from-emerald-50 to-teal-50 ring-1 ring-emerald-100/80`}
      aria-hidden
    >
      <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}

function ConfirmModal({ pending, onResolve }: { pending: Pending; onResolve: (v: boolean) => void }) {
  const tone = pending.tone ?? 'danger';
  const cancelLabel = pending.cancelLabel ?? 'Cancel';
  const confirmLabel =
    pending.confirmLabel ??
    (tone === 'danger' ? 'Delete' : tone === 'warning' ? 'Continue' : 'Confirm');

  const confirmClasses =
    tone === 'danger'
      ? 'bg-gradient-to-b from-red-600 to-red-700 text-white shadow-md shadow-red-900/25 hover:from-red-500 hover:to-red-600 focus-visible:ring-red-400/50'
      : tone === 'warning'
        ? 'bg-gradient-to-b from-amber-500 to-orange-600 text-white shadow-md shadow-amber-900/20 hover:from-amber-400 hover:to-orange-500 focus-visible:ring-amber-400/50'
        : 'bg-gradient-to-b from-emerald-400 to-emerald-500 text-zinc-950 shadow-md shadow-emerald-900/10 hover:from-emerald-300 hover:to-emerald-400 focus-visible:ring-primary/40';

  return (
    <div className="fixed inset-0 z-[520] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-desc">
      <button
        type="button"
        className="absolute inset-0 bg-zinc-950/45 backdrop-blur-[2px] transition-opacity"
        aria-label="Close"
        onClick={() => onResolve(false)}
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_24px_80px_-12px_rgba(0,0,0,0.25)] ring-1 ring-zinc-950/5">
        <div
          className={[
            'h-1 w-full',
            tone === 'danger'
              ? 'bg-gradient-to-r from-red-500 via-rose-500 to-orange-400'
              : tone === 'warning'
                ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400'
                : 'bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400',
          ].join(' ')}
        />
        <div className="px-6 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
          <div className="flex gap-4">
            {toneIcon(tone)}
            <div className="min-w-0 flex-1 pt-0.5">
              <h2 id="confirm-dialog-title" className="text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">
                {pending.title}
              </h2>
              <div id="confirm-dialog-desc" className="mt-2 text-sm leading-relaxed text-zinc-600">
                {pending.description}
              </div>
            </div>
          </div>

          {pending.footerNote === null ? null : (
            <p className="mt-5 rounded-xl bg-zinc-50/90 px-3.5 py-2.5 text-xs font-medium text-zinc-500 ring-1 ring-zinc-200/80">
              {pending.footerNote ?? 'This action cannot be undone.'}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onResolve(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={() => onResolve(true)}
              className={`inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 ${confirmClasses}`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => setPortalReady(true), []);

  const requestConfirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...opts, resolve });
    });
  }, []);

  const onResolve = useCallback((result: boolean) => {
    setPending((p) => {
      if (p) p.resolve(result);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onResolve(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pending, onResolve]);

  useEffect(() => {
    if (!pending) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [pending]);

  return (
    <ConfirmContext.Provider value={requestConfirm}>
      {children}
      {portalReady && pending ? createPortal(<ConfirmModal pending={pending} onResolve={onResolve} />, document.body) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used within ConfirmProvider');
  }
  return ctx;
}
