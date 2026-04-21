'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';

/** Second line for empty catalog: only shown to signed-in admins. */
export function AdminEmptyCatalogHint() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((data) => {
        if (cancelled) return;
        setIsAdmin(data.user?.role === 'ADMIN');
      })
      .catch(() => {
        if (cancelled) return;
        setIsAdmin(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isAdmin) return null;

  return (
    <p className="mt-2 text-sm text-zinc-600">
      Add content from{' '}
      <Link href="/bootcamp/admin" className="text-primary underline">
        Manage content
      </Link>
      .
    </p>
  );
}
