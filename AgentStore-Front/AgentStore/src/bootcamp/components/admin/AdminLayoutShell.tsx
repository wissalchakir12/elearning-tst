'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

function NavLink({
  href,
  label,
  description,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  description?: string;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={[
        'block rounded-xl px-3 py-2.5 text-left transition-all duration-200',
        active
          ? 'bg-emerald-50/60 text-zinc-950 shadow-sm ring-1 ring-primary/30 dark:bg-emerald-950/35 dark:text-zinc-50 dark:ring-emerald-500/30'
          : 'text-zinc-600 hover:bg-emerald-50/35 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100',
      ].join(' ')}
    >
      <span className="block text-sm font-medium">{label}</span>
      {description ? (
        <span className="mt-0.5 block text-xs font-normal text-zinc-500 dark:text-zinc-500">{description}</span>
      ) : null}
    </Link>
  );
}

function SubNavLink({
  href,
  label,
  description,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  description?: string;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={[
        'block rounded-lg py-2 pl-4 pr-2 text-left transition-all duration-200',
        active
          ? 'border-l-[3px] border-primary bg-emerald-50/50 text-zinc-950 shadow-sm dark:bg-emerald-950/40 dark:text-zinc-50'
          : 'border-l-2 border-transparent text-zinc-600 hover:border-emerald-200/70 hover:bg-emerald-50/25 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-emerald-800/50 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100',
      ].join(' ')}
    >
      <span className="block text-sm font-medium">{label}</span>
      {description ? (
        <span className="mt-0.5 block text-[11px] font-normal leading-snug text-zinc-500 dark:text-zinc-500">{description}</span>
      ) : null}
    </Link>
  );
}

export function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCoursesSection =
    pathname.startsWith('/bootcamp/admin/courses') ||
    pathname.startsWith('/bootcamp/admin/lessons') ||
    pathname.startsWith('/bootcamp/admin/quizzes') ||
    pathname === '/bootcamp/admin';

  const isCatalogActive =
    pathname.startsWith('/bootcamp/admin/courses') ||
    pathname.startsWith('/bootcamp/admin/lessons') ||
    pathname.startsWith('/bootcamp/admin/quizzes');

  const isManageContentActive = pathname === '/bootcamp/admin';

  const isLearners = pathname === '/bootcamp/admin/users' || pathname.startsWith('/bootcamp/admin/users/');

  const coursesGroupActive = isCatalogActive || isManageContentActive;

  const [coursesOpen, setCoursesOpen] = useState(coursesGroupActive);

  useEffect(() => {
    // Avoid setState directly inside effect body (eslint react-hooks/set-state-in-effect).
    window.setTimeout(() => setMobileOpen(false), 0);
  }, [pathname]);

  useEffect(() => {
    // Avoid setState directly inside effect body (eslint react-hooks/set-state-in-effect).
    if (coursesGroupActive) window.setTimeout(() => setCoursesOpen(true), 0);
  }, [coursesGroupActive]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const toggleCourses = () => setCoursesOpen((o) => !o);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] w-full flex-col md:flex-row">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-zinc-200/80 bg-zinc-50/95 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/95 md:hidden">
        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">Admin</span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
          aria-expanded={mobileOpen}
          aria-controls="admin-sidebar"
        >
          <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
          Menu
        </button>
      </div>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-zinc-900/25 backdrop-blur-[1px] md:hidden"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      ) : null}

      <aside
        id="admin-sidebar"
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-[min(17.5rem,88vw)] flex-col border-r border-zinc-200/80 border-l-[3px] border-l-primary/70 bg-gradient-to-b from-emerald-50/45 via-zinc-50/98 to-zinc-100/95 shadow-xl transition-transform duration-200 ease-out dark:border-white/10 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-950 md:static md:z-0 md:w-56 md:min-w-[14rem] md:translate-x-0 md:shadow-none lg:w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        ].join(' ')}
      >
        <div className="flex h-14 items-center border-b border-emerald-100/80 px-4 dark:border-emerald-900/40 md:h-auto md:border-0 md:pb-2 md:pt-8">
          <div className="md:px-1">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-primary">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(72,211,152,0.55)]" aria-hidden />
              Console
            </p>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Talent Performer</p>
          </div>
          <button
            type="button"
            onClick={closeMobile}
            className="ml-auto rounded-lg p-2 text-zinc-500 hover:bg-white/60 hover:text-zinc-800 dark:hover:bg-white/10 dark:hover:text-zinc-200 md:hidden"
            aria-label="Close sidebar"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 pb-8">
          <div className="space-y-3">
            <div
              className={[
                'rounded-xl bg-white/50 p-1 ring-1 transition-shadow dark:bg-zinc-900/50',
                coursesGroupActive
                  ? 'shadow-[0_1px_12px_-4px_rgba(72,211,152,0.35)] ring-primary/35 dark:ring-emerald-500/25'
                  : 'ring-zinc-200/60 dark:ring-white/10',
              ].join(' ')}
            >
              <button
                type="button"
                onClick={toggleCourses}
                className={[
                  'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left transition-colors',
                  coursesGroupActive
                    ? 'bg-emerald-50/70 text-zinc-950 shadow-sm ring-1 ring-primary/25 dark:bg-emerald-950/40 dark:text-zinc-50 dark:ring-emerald-500/30'
                    : 'text-zinc-700 hover:bg-emerald-50/40 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100',
                ].join(' ')}
                aria-expanded={coursesOpen}
              >
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">Courses</span>
                  <span className="mt-0.5 block text-[11px] font-normal text-zinc-500 dark:text-zinc-400">Catalog & builder</span>
                </span>
                <svg
                  className={[
                    'h-4 w-4 shrink-0 transition-transform',
                    coursesGroupActive ? 'text-primary' : 'text-zinc-500 dark:text-zinc-500',
                    coursesOpen ? 'rotate-180' : '',
                  ].join(' ')}
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  aria-hidden
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {coursesOpen ? (
                <div className="mt-1 space-y-0.5 border-t border-emerald-100/90 pt-1 dark:border-emerald-900/40">
                  <SubNavLink
                    href="/bootcamp/admin/courses"
                    label="Catalog"
                    description="Courses & modules"
                    active={isCatalogActive}
                    onNavigate={closeMobile}
                  />
                  <SubNavLink
                    href="/bootcamp/admin"
                    label="Manage content"
                    description="Quick create & media"
                    active={isManageContentActive}
                    onNavigate={closeMobile}
                  />
                </div>
              ) : null}
            </div>

            <NavLink
              href="/bootcamp/admin/users"
              label="Learners"
              description="Directory & accounts"
              active={isLearners}
              onNavigate={closeMobile}
            />
          </div>
        </nav>
      </aside>

      <div className="min-h-0 flex-1 overflow-auto bg-zinc-50/50 dark:bg-zinc-950">
        <div className="mx-auto min-h-[calc(100dvh-4rem-3.5rem)] w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 md:min-h-[calc(100dvh-4rem)] md:py-8 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
