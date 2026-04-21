'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_ADMIN_CREATE_LEARNER,
  GQL_ADMIN_DELETE_LEARNER,
  GQL_ADMIN_SET_LEARNER_PASSWORD,
  GQL_ADMIN_USERS,
} from '@/bootcamp/lib/graphql-operations';
import {
  copyToClipboard,
  EyeIcon,
  PasswordInputRow,
  validatePasswordClient,
} from '@/bootcamp/components/admin/learnerPasswordUi';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type LearnerRow = {
  id: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
};

type ListResponse = {
  users: LearnerRow[];
  total: number;
  page: number;
  limit: number;
  sort?: string;
};

type CreateResponse = {
  ok: true;
  user: { id: string; email: string; role: string };
};

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    </svg>
  );
}

export default function AdminUsersPage() {
  const confirm = useConfirm();
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 20;
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [sort, setSort] = useState<
    'createdAt_desc' | 'createdAt_asc' | 'email_asc' | 'email_desc'
  >('createdAt_desc');

  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCreatePw, setShowCreatePw] = useState(false);
  const [showCreateConfirm, setShowCreateConfirm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createdPasswordToShare, setCreatedPasswordToShare] = useState<string | null>(null);
  const [showCreatedPw, setShowCreatedPw] = useState(false);
  const [createdEmailLabel, setCreatedEmailLabel] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [passwordModalUser, setPasswordModalUser] = useState<LearnerRow | null>(null);
  const [modalPassword, setModalPassword] = useState('');
  const [modalConfirm, setModalConfirm] = useState('');
  const [showModalPw, setShowModalPw] = useState(false);
  const [showModalConfirm, setShowModalConfirm] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalDonePassword, setModalDonePassword] = useState<string | null>(null);
  const [showModalDonePw, setShowModalDonePw] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await graphqlJson<{ adminUsers: ListResponse }>(GQL_ADMIN_USERS, {
        page,
        limit,
        ...(debouncedQ ? { q: debouncedQ } : {}),
        ...(sort !== 'createdAt_desc' ? { sort } : {}),
      });
      setData(result.adminUsers ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedQ, sort]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const next = searchInput.trim();
      setDebouncedQ((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const openPasswordModal = (row: LearnerRow) => {
    setPasswordModalUser(row);
    setModalPassword('');
    setModalConfirm('');
    setModalError(null);
    setModalDonePassword(null);
    setShowModalPw(false);
    setShowModalConfirm(false);
    setShowModalDonePw(false);
  };

  const closePasswordModal = () => {
    setPasswordModalUser(null);
    setModalPassword('');
    setModalConfirm('');
    setModalError(null);
    setModalDonePassword(null);
    setShowModalPw(false);
    setShowModalConfirm(false);
    setShowModalDonePw(false);
  };

  const onModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalUser) return;
    setModalError(null);

    const pwErr = validatePasswordClient(modalPassword);
    if (pwErr) {
      setModalError(pwErr);
      return;
    }
    if (modalPassword !== modalConfirm) {
      setModalError('Passwords do not match.');
      return;
    }

    setModalSaving(true);
    try {
      await graphqlJson<{ adminSetLearnerPassword: unknown }>(GQL_ADMIN_SET_LEARNER_PASSWORD, {
        id: passwordModalUser.id,
        password: modalPassword,
      });
      setModalDonePassword(modalPassword);
      setModalPassword('');
      setModalConfirm('');
      setShowModalDonePw(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setModalSaving(false);
    }
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(false);
    setCreatedPasswordToShare(null);
    setCreatedEmailLabel(null);

    const emailNorm = email.trim().toLowerCase();
    if (!emailNorm) {
      setCreateError('Email is required.');
      return;
    }
    const pwErr = validatePasswordClient(password);
    if (pwErr) {
      setCreateError(pwErr);
      return;
    }
    if (password !== confirmPassword) {
      setCreateError('Passwords do not match.');
      return;
    }

    const passwordPlain = password;
    setCreating(true);
    try {
      const result = await graphqlJson<{ adminCreateLearner: CreateResponse }>(
        GQL_ADMIN_CREATE_LEARNER,
        {
          email: emailNorm,
          password: passwordPlain,
        },
      );
      const parsed = result.adminCreateLearner;
      if (!parsed.ok || !parsed.user) {
        throw new Error('Unexpected response from server.');
      }
      setCreateSuccess(true);
      setCreatedPasswordToShare(passwordPlain);
      setCreatedEmailLabel(emailNorm);
      setShowCreatedPw(false);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      if (page !== 1) {
        setPage(1);
      } else {
        await load();
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setCreating(false);
    }
  };

  const onDelete = async (row: LearnerRow) => {
    const ok = await confirm({
      title: 'Remove this learner?',
      description: (
        <>
          Permanently remove{' '}
          <span className="font-semibold text-zinc-800">{row.email}</span>? Their progress, quiz attempts,
          and notes will be deleted.
        </>
      ),
      confirmLabel: 'Remove learner',
      tone: 'danger',
    });
    if (!ok) return;

    setDeletingId(row.id);
    setError(null);
    try {
      await graphqlJson<{ adminDeleteLearner: unknown }>(GQL_ADMIN_DELETE_LEARNER, { id: row.id });
      if (data && data.users.length === 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await load();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeletingId(null);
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
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl">
          Learners
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Passwords are stored securely (hashed). After creating or changing a password, copy it here
          to share with the learner outside the app. Existing passwords cannot be read back—use
          <strong className="font-medium text-zinc-800 dark:text-zinc-200"> View </strong>
          to set a new one.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowCreate((s) => !s);
              setCreateError(null);
              setCreateSuccess(false);
              setCreatedPasswordToShare(null);
              setCreatedEmailLabel(null);
            }}
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            {showCreate ? 'Hide form' : 'Create learner'}
          </button>
          <Link
            href="/bootcamp/admin/users/create"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Open full page
          </Link>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block min-w-[200px] shrink-0 sm:min-w-[14rem]">
            <span className="text-xs font-medium text-zinc-600">Search email</span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter by email…"
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              aria-label="Filter learners by email"
            />
          </label>
          <label className="block min-w-[12rem] shrink-0">
            <span className="text-xs font-medium text-zinc-600">Sort</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as typeof sort);
                setPage(1);
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="createdAt_desc">Newest first</option>
              <option value="createdAt_asc">Oldest first</option>
              <option value="email_asc">Email A–Z</option>
              <option value="email_desc">Email Z–A</option>
            </select>
          </label>
        </div>
      </div>

      {showCreate ? (
        <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900 sm:p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">New learner</h2>
              <p className="mt-1 text-xs text-zinc-600">
                Initial password must be at least 8 characters with one letter and one digit.
              </p>
            </div>
            <p className="text-xs text-zinc-500">
              Tip: you can also use the <Link href="/bootcamp/admin/users/create" className="text-primary underline decoration-primary/30 underline-offset-2">full page</Link>.
            </p>
          </div>
          <p className="mt-1 text-xs text-zinc-600">
            Initial password must be at least 8 characters with one letter and one digit.
          </p>
          <form onSubmit={(e) => void onCreate(e)} className="mt-4 space-y-4" noValidate>
            {createError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                {createError}
              </div>
            ) : null}
            {createSuccess && createdPasswordToShare && createdEmailLabel ? (
              <div
                className="rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-3 text-sm text-emerald-950"
                role="status"
              >
                <p className="font-medium">Account created for {createdEmailLabel}</p>
                <p className="mt-1 text-xs text-emerald-900/90">
                  Copy the password below now — it is not stored in readable form.
                </p>
                <div className="relative mt-2 flex gap-2">
                  <input
                    readOnly
                    type={showCreatedPw ? 'text' : 'password'}
                    value={createdPasswordToShare}
                    className="flex-1 rounded-md border border-emerald-200/80 bg-white px-3 py-2 font-mono text-sm text-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatedPw((s) => !s)}
                    className="shrink-0 rounded-md border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-emerald-50"
                  >
                    {showCreatedPw ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(createdPasswordToShare)}
                    className="shrink-0 rounded-md bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ) : null}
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
              show={showCreatePw}
              onToggleShow={() => setShowCreatePw((s) => !s)}
            />
            <PasswordInputRow
              id="create-confirm"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              show={showCreateConfirm}
              onToggleShow={() => setShowCreateConfirm((s) => !s)}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? 'Creating…' : 'Create learner'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreate(false);
                  setCreateError(null);
                  setCreateSuccess(false);
                  setCreatedPasswordToShare(null);
                  setCreatedEmailLabel(null);
                }}
                className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {passwordModalUser ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pw-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 id="pw-modal-title" className="text-lg font-semibold text-zinc-950">
                {modalDonePassword ? 'Password updated' : 'Set password'}
              </h2>
              <button
                type="button"
                onClick={closePasswordModal}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-sm text-zinc-600">
              {modalDonePassword ? (
                <>Share this password with {passwordModalUser.email} outside the app.</>
              ) : (
                <>
                  Set a new sign-in password for <strong className="font-medium text-zinc-800">{passwordModalUser.email}</strong>.
                  This replaces their current password.
                </>
              )}
            </p>

            {modalDonePassword ? (
              <div className="mt-4">
                <div className="relative flex gap-2">
                  <input
                    readOnly
                    type={showModalDonePw ? 'text' : 'password'}
                    value={modalDonePassword}
                    className="flex-1 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowModalDonePw((s) => !s)}
                    className="shrink-0 rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    {showModalDonePw ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(modalDonePassword)}
                    className="shrink-0 rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Copy
                  </button>
                </div>
                <button
                  type="button"
                  onClick={closePasswordModal}
                  className="mt-4 w-full rounded-md border border-zinc-300 bg-white py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void onModalSubmit(e)} className="mt-4 space-y-4">
                {modalError ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                    {modalError}
                  </div>
                ) : null}
                <PasswordInputRow
                  id="modal-password"
                  label="New password"
                  value={modalPassword}
                  onChange={setModalPassword}
                  autoComplete="new-password"
                  show={showModalPw}
                  onToggleShow={() => setShowModalPw((s) => !s)}
                />
                <PasswordInputRow
                  id="modal-confirm"
                  label="Confirm password"
                  value={modalConfirm}
                  onChange={setModalConfirm}
                  autoComplete="new-password"
                  show={showModalConfirm}
                  onToggleShow={() => setShowModalConfirm((s) => !s)}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={modalSaving}
                    className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {modalSaving ? 'Saving…' : 'Save password'}
                  </button>
                  <button type="button" onClick={closePasswordModal} className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Loading…</p>
        </div>
      ) : (
        <>
          {data && data.total > 0 ? (
            <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
              {data.total} learner{data.total === 1 ? '' : 's'} total
            </p>
          ) : null}
          <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 dark:border-white/10 dark:bg-zinc-800/50">
                  <th className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200">Email</th>
                  <th className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200">Status</th>
                  <th className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200">Role</th>
                  <th className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200">Created</th>
                  <th className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                    Password
                    <span className="mt-0.5 block text-[10px] font-normal text-zinc-500 dark:text-zinc-400">set / view</span>
                  </th>
                  <th className="w-[4.5rem] px-4 py-3 text-right font-medium text-zinc-800 dark:text-zinc-200">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {!data || data.users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
                      {debouncedQ ? (
                        <>No learners match your search. Try a different email filter.</>
                      ) : (
                        <>
                          No learners yet. Use{' '}
                          <strong className="font-medium text-zinc-800 dark:text-zinc-200">Create learners</strong> above to add one.
                        </>
                      )}
                    </td>
                  </tr>
                ) : (
                  data.users.map((u) => (
                    <tr key={u.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                      <td className="px-4 py-3">
                        <Link
                          href={`/bootcamp/admin/users/${u.id}`}
                          className="font-medium text-emerald-800 underline decoration-emerald-200 underline-offset-4 transition hover:text-emerald-900"
                        >
                          {u.email}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {(u.active ?? true) ? (
                          <span className="inline-flex rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 px-2 py-0.5 text-xs font-medium text-emerald-900">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700">
                            Deactivated
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 capitalize text-zinc-700 dark:text-zinc-300">{u.role.toLowerCase()}</td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {new Date(u.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openPasswordModal(u)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/90 bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0"
                          title="Set a new password to share with this learner"
                        >
                          <EyeIcon className="h-4 w-4 text-emerald-700" />
                          View
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void onDelete(u)}
                          disabled={deletingId === u.id}
                          className="inline-flex items-center justify-center rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          title={`Delete ${u.email}`}
                          aria-label={`Delete learner ${u.email}`}
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data && totalPages > 1 ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-600">
                Page {data.page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
