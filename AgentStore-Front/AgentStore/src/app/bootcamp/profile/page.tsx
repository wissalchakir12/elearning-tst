'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchMe, logout } from '@/bootcamp/lib/auth';
import {
  changeAdminPassword,
  fetchMeProfile,
  logoutEverywhere,
  updateMeProfile,
  uploadMyAvatar,
  type MeProfile,
} from '@/bootcamp/lib/me';

function initialsFromName(fullName: string | null, email: string) {
  const base = (fullName ?? '').trim();
  if (base) {
    const parts = base.split(/\s+/).filter(Boolean);
    const a = parts[0]?.[0] ?? '';
    const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
    return (a + b).toUpperCase() || 'U';
  }
  return (email.trim()[0] ?? 'U').toUpperCase();
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<Awaited<ReturnType<typeof fetchMe>> | null>(null);
  const [profile, setProfile] = useState<MeProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarHover, setAvatarHover] = useState(false);

  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [logoutAllBusy, setLogoutAllBusy] = useState(false);

  const isAdmin = me?.user?.role === 'ADMIN';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchMe(), fetchMeProfile()])
      .then(([m, p]) => {
        if (cancelled) return;
        setMe(m);
        setProfile(p);
        setFullName(p.fullName ?? '');
      })
      .catch(() => {
        if (cancelled) return;
        // Not logged in -> redirect to login.
        router.push('/bootcamp/login?next=%2Fprofile');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const avatarLabel = useMemo(() => {
    if (!profile) return 'U';
    return initialsFromName(profile.fullName, profile.email);
  }, [profile]);

  const onSave = async () => {
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const v = fullName.trim();
      await updateMeProfile({ fullName: v ? v : null });
      const p = await fetchMeProfile();
      setProfile(p);
      setFullName(p.fullName ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onPickAvatar = async (file: File | null) => {
    if (!file || !profile) return;
    setAvatarBusy(true);
    setError(null);
    try {
      await uploadMyAvatar(file);
      const p = await fetchMeProfile();
      setProfile(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setAvatarBusy(false);
    }
  };

  const onLogout = async () => {
    setError(null);
    try {
      await logout();
      router.push('/bootcamp/login');
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Logout failed');
    }
  };

  const onLogoutEverywhere = async () => {
    setLogoutAllBusy(true);
    setError(null);
    try {
      await logoutEverywhere();
      router.push('/bootcamp/login');
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Logout everywhere failed');
    } finally {
      setLogoutAllBusy(false);
    }
  };

  const onChangePassword = async () => {
    setPwBusy(true);
    setError(null);
    try {
      await changeAdminPassword({
        currentPassword: pwCurrent,
        newPassword: pwNew,
      });
      router.push('/bootcamp/login');
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Password change failed');
    } finally {
      setPwBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="relative mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_70%)]" />
          <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
          <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
        </div>

        <div className="relative rounded-2xl border border-zinc-200 bg-white/90 p-6 text-sm text-zinc-700 shadow-sm backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 shadow-sm" />
            <p className="font-medium">Loading profile…</p>
          </div>
          <p className="mt-1 text-xs text-zinc-600">Fetching your account details.</p>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="relative mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_70%)]" />
        <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
      </div>

      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
          {isAdmin ? 'Admin' : 'Learner'}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          Profile
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Manage your personal details and security settings.
        </p>
      </div>

      {error ? (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      ) : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
          Personal
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">
          Personal info
        </h2>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className="relative h-16 w-16 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 shadow-sm"
            onMouseEnter={() => setAvatarHover(true)}
            onMouseLeave={() => setAvatarHover(false)}
          >
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-zinc-700">
                {avatarLabel}
              </div>
            )}
            <div
              className={[
                'pointer-events-none absolute inset-0 bg-gradient-to-b from-black/0 to-black/30 transition-opacity',
                avatarHover ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />
          </div>
          <div className="flex-1">
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">Full name</span>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="Your name"
              />
            </label>
            <p className="mt-2 text-xs text-zinc-500">
              Used on certificates.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Email</span>
            <input
              readOnly
              value={profile.email}
              className="mt-1 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 shadow-sm"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Photo</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={avatarBusy}
              onChange={(e) => void onPickAvatar(e.target.files?.[0] ?? null)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 shadow-sm outline-none transition focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/15 file:mr-3 file:rounded-md file:border-0 file:bg-gradient-to-r file:from-emerald-600 file:via-teal-600 file:to-sky-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:brightness-105 disabled:opacity-60"
            />
            <p className="mt-2 text-xs text-zinc-500">jpg/png/webp, max 5MB.</p>
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>

          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
          >
            Sign out
          </button>
        </div>
      </section>

      {isAdmin ? (
        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
            Security
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">
            Security
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">Current password</span>
              <input
                type="password"
                value={pwCurrent}
                onChange={(e) => setPwCurrent(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">New password</span>
              <input
                type="password"
                value={pwNew}
                onChange={(e) => setPwNew(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void onChangePassword()}
              disabled={pwBusy}
              className="inline-flex h-10 items-center justify-center rounded-md bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-800 px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pwBusy ? 'Updating…' : 'Change password'}
            </button>

            <button
              type="button"
              onClick={() => void onLogoutEverywhere()}
              disabled={logoutAllBusy}
              className="inline-flex h-10 items-center justify-center rounded-md border border-red-200 bg-gradient-to-b from-red-50 to-white px-4 text-sm font-semibold text-red-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-red-100 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logoutAllBusy ? 'Working…' : 'Logout everywhere'}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

