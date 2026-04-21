'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_VERIFY_CERTIFICATE } from '@/bootcamp/lib/graphql-operations';

type ValidPayload = {
  valid: true;
  courseTitle: string;
  learnerFullName: string;
  issuedAt: string;
};

type InvalidPayload = {
  valid: false;
  reason: string;
};

type VerifyPayload = ValidPayload | InvalidPayload;

export default function VerifyCertificatePage() {
  const params = useParams<{ code: string }>();
  const code = params.code ?? '';

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<VerifyPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code.trim()) {
      window.setTimeout(() => {
        setLoading(false);
        setData({ valid: false, reason: 'Missing code.' });
      }, 0);
      return;
    }
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
    }, 0);
    graphqlJson<{ verifyCertificate: VerifyPayload }>(GQL_VERIFY_CERTIFICATE, {
      code: code.trim(),
    })
      .then((result) => {
        if (!cancelled) window.setTimeout(() => setData(result.verifyCertificate), 0);
      })
      .catch((e) => {
        if (!cancelled) {
          window.setTimeout(() => {
            if (!cancelled) {
              setError(e instanceof Error ? e.message : 'Verification failed');
              setData(null);
            }
          }, 0);
        }
      })
      .finally(() => {
        if (!cancelled) window.setTimeout(() => setLoading(false), 0);
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="relative mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.16),transparent_70%)]" />
        <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <p className="text-xs font-semibold uppercase tracking-wide text-primary/80">
        Certificate verification
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
        Talent Performer LMS
      </h1>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white/90 p-5 text-sm text-zinc-700 shadow-sm backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 shadow-sm" />
            <p className="font-medium">Verifying…</p>
          </div>
          <p className="mt-1 text-xs text-zinc-600">Checking the certificate code.</p>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      ) : data && data.valid ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-emerald-900">Valid certificate</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-800/80">
                Course
              </dt>
              <dd className="mt-0.5 font-medium text-emerald-950">{data.courseTitle}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-800/80">
                Awarded to
              </dt>
              <dd className="mt-0.5 font-medium text-emerald-950">{data.learnerFullName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-800/80">
                Issued at
              </dt>
              <dd className="mt-0.5 text-emerald-950">
                {new Date(data.issuedAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      ) : data && !data.valid ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-amber-900">Invalid certificate</p>
          <p className="mt-2 text-sm text-amber-950/90">{data.reason}</p>
        </div>
      ) : null}

      <p className="mt-8 text-sm text-zinc-600">
        <Link href="/bootcamp/courses" className="font-medium text-primary underline">
          Back to courses
        </Link>
      </p>
    </div>
  );
}
