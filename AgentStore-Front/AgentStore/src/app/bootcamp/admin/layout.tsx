'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';
import { AdminLayoutShell } from '@/bootcamp/components/admin/AdminLayoutShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchMe()
      .then((data) => {
        if (cancelled) return;
        const user = data.user;
        if (!user) {
          router.replace('/bootcamp/login');
          return;
        }
        if (user.role !== 'ADMIN') {
          router.replace('/bootcamp/courses');
          return;
        }
        setAllowed(true);
      })
      .catch(() => {
        if (cancelled) return;
        router.replace('/bootcamp/login');
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!allowed) {
    return (
      <div className="relative mx-auto flex min-h-[45vh] w-full max-w-6xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-72 w-[1000px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
          <div className="absolute -left-40 top-12 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-3xl" />
          <div className="absolute -right-40 top-16 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-3xl" />
        </div>

        <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white/90 px-5 py-4 text-sm text-zinc-800 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-200">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 shadow-sm" />
            <p className="font-medium">Checking access…</p>
          </div>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Verifying your admin session and permissions.
          </p>
        </div>
      </div>
    );
  }

  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}

