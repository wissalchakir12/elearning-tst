'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_LOGIN } from '@/bootcamp/lib/graphql-operations';
import { safeInternalPath } from '@/bootcamp/lib/safe-redirect';

type LoginResponse =
  | {
      ok: true;
      user: { id: string; email: string; role: 'ADMIN' | 'LEARNER' };
    }
  | { ok?: false; user?: unknown };

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={['animate-spin', className].filter(Boolean).join(' ')}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
      />
    </svg>
  );
}

function IconLock({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const marketingHomeHref = 'https://talentperformer.com';
  const loginHeroUrl =
    process.env.NEXT_PUBLIC_BOOTCAMP_LOGIN_HERO_URL ??
    '/login_hero.png';

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setLoading(true);
    try {
      const data = await graphqlJson<{ login: LoginResponse }>(GQL_LOGIN, {
        email: emailTrimmed,
        password,
        rememberMe,
      });
      const payload = data.login;
      const role =
        payload && 'user' in payload ? (payload.user as { role?: string })?.role : null;

      const nextRaw =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      const next = safeInternalPath(nextRaw);
      if (next) {
        router.push(next);
      } else if (role === 'ADMIN') {
        router.push('/bootcamp/admin/users');
      } else {
        router.push('/bootcamp');
      }
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/invalid credentials|unauthorized|Forbidden/i.test(msg)) {
        setError('Invalid email or password. Please try again.');
      } else {
        setError(msg || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-[family-name:var(--font-inter)] min-h-dvh w-full bg-zinc-50 text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <div className="flex min-h-dvh flex-col lg:flex-row">
        {/* Left: image with dark overlay */}
        <aside className="relative hidden flex-1 lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center blur-[1.5px] scale-[1.02]"
            style={{ backgroundImage: `url("${loginHeroUrl}")` }}
            aria-hidden
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950/90 via-zinc-950/60 to-zinc-950/25" />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/20 via-transparent to-zinc-950/45" />

          <div className="relative flex h-dvh flex-col justify-between px-10 py-10">
            <a
              href={marketingHomeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-zinc-950 text-lg font-bold">
                TP
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold tracking-tight text-white drop-shadow-sm sm:text-base">
                  Talent Performer
                </span>
                <span className="block text-xs text-white/75 drop-shadow-sm sm:text-sm">
                  AI engineering bootcamp
                </span>
              </span>
            </a>

            <div className="max-w-md space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight text-white drop-shadow sm:text-4xl">
                Welcome back.
              </h2>
              <p className="text-sm leading-relaxed text-white/80 drop-shadow-sm">
                Log in to continue your learning journey.
              </p>
            </div>

            <p className="text-xs text-white/60">
              © {new Date().getFullYear()} Talent Performer AI engineering bootcamp
            </p>
          </div>
        </aside>

        {/* Right: centered card */}
        <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950 sm:px-6 lg:px-10">
          <div className="w-full max-w-[420px]">
            {/* Mobile header */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <a
                href={marketingHomeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-zinc-950 text-sm font-bold">
                  TP
                </span>
                <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
                  Talent Performer
                </span>
              </a>
            </div>

            <div
              className={[
                'rounded-2xl border border-white/10 bg-white/80 p-6 shadow-2xl backdrop-blur-lg ring-1 ring-zinc-950/5 transition-all duration-200 dark:border-white/10 dark:bg-zinc-900/90 dark:ring-white/10 sm:p-8',
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
              ].join(' ')}
            >
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-[28px]">
                  Log in
                </h1>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Welcome back. Enter your credentials to continue.
                </p>
              </div>

              {error ? (
                <div
                  id="login-error-summary"
                  className="mt-5 rounded-xl border border-red-200/70 bg-red-50/70 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
                  role="alert"
                  aria-live="polite"
                >
                  {error}
                </div>
              ) : null}

              <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Email
                  </label>
                  <div className="relative">
                    <IconMail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded-xl border border-zinc-200 bg-white/70 px-3 py-3 pl-11 text-sm text-zinc-950 outline-none transition-all duration-200 placeholder:text-zinc-400 focus:-translate-y-[1px] focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-950/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-950 dark:focus:ring-emerald-500/25"
                      aria-describedby={error ? 'login-error-summary' : undefined}
                      aria-invalid={!!error}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Password
                  </label>
                  <div className="relative">
                    <IconLock className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-zinc-200 bg-white/70 px-3 py-3 pl-11 pr-14 text-sm text-zinc-950 outline-none transition-all duration-200 placeholder:text-zinc-400 focus:-translate-y-[1px] focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-950/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-950 dark:focus:ring-emerald-500/25"
                      aria-describedby={error ? 'login-error-summary' : undefined}
                      aria-invalid={!!error}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-zinc-600 transition-colors duration-200 hover:bg-zinc-100 hover:text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <label className="flex max-w-[14rem] cursor-pointer select-none flex-col gap-0.5 sm:max-w-none">
                    <span className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 shrink-0 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500/30 dark:border-zinc-600 dark:bg-zinc-900"
                      />
                      Remember me
                    </span>
                    <span className="pl-6 text-[11px] leading-snug text-zinc-500 dark:text-zinc-500">
                      {rememberMe
                        ? 'Stay signed in on this device for 30 days.'
                        : 'Sign out when you close the browser.'}
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-500 to-teal-400 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 will-change-transform hover:scale-[1.01] hover:shadow-xl hover:shadow-emerald-500/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {loading ? (
                    <>
                      <Spinner className="h-5 w-5 text-white" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </form>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <a
                href={marketingHomeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                Home
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
