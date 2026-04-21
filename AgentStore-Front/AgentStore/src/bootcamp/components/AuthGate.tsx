'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';
import { safeInternalPath } from '@/bootcamp/lib/safe-redirect';

function FullscreenLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-zinc-50 text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
      <p className="text-sm">Loading…</p>
    </div>
  );
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/bootcamp/admin' || pathname.startsWith('/bootcamp/admin/');
}

function isLearnerPath(pathname: string): boolean {
  return (
    pathname === '/bootcamp' ||
    pathname.startsWith('/bootcamp/courses') ||
    pathname.startsWith('/bootcamp/lesson')
  );
}

/**
 * Enforces login-first and role-separated areas using the browser session cookie
 * (same behavior client-side as fetch to the API with credentials). Edge middleware
 * cannot see HttpOnly API cookies when the UI runs on a different origin/port.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setReady(false);

      let user: Awaited<ReturnType<typeof fetchMe>>['user'] = null;
      try {
        const data = await fetchMe();
        user = data.user;
      } catch {
        user = null;
      }
      if (cancelled) return;

      const nextParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      const safeNext = safeInternalPath(nextParam);

      if (pathname === '/bootcamp/login') {
        if (user) {
          if (safeNext) {
            router.replace(safeNext);
          } else if (user.role === 'ADMIN') {
            router.replace('/bootcamp/admin/users');
          } else {
            router.replace('/bootcamp');
          }
          return;
        }
        setReady(true);
        return;
      }

      if (!user) {
        const q = typeof window !== 'undefined' ? window.location.search ?? '' : '';
        const next = encodeURIComponent(`${pathname}${q}`);
        router.replace(`/bootcamp/login?next=${next}`);
        return;
      }

      if (user.role === 'ADMIN' && isLearnerPath(pathname)) {
        router.replace('/bootcamp/admin/users');
        return;
      }
      if (user.role === 'LEARNER' && isAdminPath(pathname)) {
        router.replace('/bootcamp');
        return;
      }

      setReady(true);
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return <FullscreenLoader />;
  }

  return <>{children}</>;
}
