'use client';

import Link from 'next/link';
import { useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_ADMIN_CREATE_LEARNER } from '@/bootcamp/lib/graphql-operations';
import {
  copyToClipboard,
  PasswordInputRow,
  validatePasswordClient,
} from '@/bootcamp/components/admin/learnerPasswordUi';

type CreateResponse = {
  ok: true;
  user: { id: string; email: string; role: string };
};

export default function AdminCreateLearnerPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const [showCreatedPw, setShowCreatedPw] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedEmail(null);
    setCreatedPassword(null);

    const emailNorm = email.trim().toLowerCase();
    if (!emailNorm) return setError('Email is required.');

    const pwErr = validatePasswordClient(password);
    if (pwErr) return setError(pwErr);
    if (password !== confirmPassword) return setError('Passwords do not match.');

    const passwordPlain = password;

    setBusy(true);
    try {
      const result = await graphqlJson<{ adminCreateLearner: CreateResponse }>(
        GQL_ADMIN_CREATE_LEARNER,
        { email: emailNorm, password: passwordPlain },
      );
      const parsed = result.adminCreateLearner;
      if (!parsed.ok || !parsed.user) throw new Error('Unexpected response from server.');

      setCreatedEmail(emailNorm);
      setCreatedPassword(passwordPlain);
      setShowCreatedPw(false);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setShowPw(false);
      setShowConfirm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
      </div>

      <div className="mb-6">
        <Link
          href="/bootcamp/admin/users"
          className="inline-flex items-center gap-2 text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
        >
          ← Back to learners
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary/90">
          Admin
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          Create learner
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Create a new learner account and copy the initial password to share securely.
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        {error ? (
          <div
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        ) : null}

        {createdEmail && createdPassword ? (
          <div
            className="mb-4 rounded-xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white px-4 py-3 text-sm text-emerald-950"
            role="status"
          >
            <p className="font-semibold">Account created for {createdEmail}</p>
            <p className="mt-1 text-xs text-emerald-900/90">
              Copy the password below now — it is not stored in readable form.
            </p>
            <div className="mt-2 flex gap-2">
              <input
                readOnly
                type={showCreatedPw ? 'text' : 'password'}
                value={createdPassword}
                className="flex-1 rounded-md border border-emerald-200/80 bg-white px-3 py-2 font-mono text-sm text-zinc-900 shadow-sm"
              />
              <button
                type="button"
                onClick={() => setShowCreatedPw((s) => !s)}
                className="shrink-0 rounded-md border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-emerald-50"
              >
                {showCreatedPw ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                onClick={() => void copyToClipboard(createdPassword)}
                className="shrink-0 rounded-md bg-emerald-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 hover:-translate-y-0.5 active:translate-y-0"
              >
                Copy
              </button>
            </div>
          </div>
        ) : null}

        <h2 className="text-sm font-semibold text-zinc-900">Learner details</h2>
        <p className="mt-1 text-xs text-zinc-600">
          Initial password must be at least 8 characters with one letter and one digit.
        </p>

        <form onSubmit={(e) => void onSubmit(e)} className="mt-4 space-y-4" noValidate>
          <label className="block max-w-md" htmlFor="create-email">
            <span className="text-sm font-medium text-zinc-800">Email</span>
            <input
              id="create-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="learner@example.com"
            />
          </label>

          <PasswordInputRow
            id="create-password"
            label="Initial password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            show={showPw}
            onToggleShow={() => setShowPw((s) => !s)}
          />

          <PasswordInputRow
            id="create-confirm"
            label="Confirm password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            show={showConfirm}
            onToggleShow={() => setShowConfirm((s) => !s)}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Creating…' : 'Create learner'}
            </button>
            <Link
              href="/bootcamp/admin/users"
              className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
