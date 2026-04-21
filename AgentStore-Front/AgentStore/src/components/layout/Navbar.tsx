"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

function ThemeToggleButton() {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-800 transition hover:bg-gray-100 dark:border-white/15 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
          />
        </svg>
      ) : (
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
          />
        </svg>
      )}
    </button>
  );
}

const navLinkClass =
  "rounded-md px-2 py-1 text-sm/6 text-gray-950 transition-all transform-gpu hover:scale-105 hover:bg-emerald-100 hover:text-emerald-900 dark:text-zinc-100 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-100";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="line-b fixed inset-x-0 top-0 z-20 flex h-14 min-w-0 items-center justify-between gap-2 bg-white px-4 after:-bottom-px sm:px-6 dark:bg-zinc-950 dark:after:bg-white/10">
      {/* Logo */}
      <Link
        href="/"
        className="min-w-0 shrink-0 transition-transform transform-gpu hover:scale-105"
        aria-label="Home"
      >
        <span className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl dark:text-zinc-50">
          <span>Talent</span>
          <span className="text-[#34d399]">Performer</span>
        </span>
      </Link>

      {/* Announcement Badge */}
      <div className="@container hidden min-w-0 flex-1 justify-start pl-8 lg:flex"></div>

      {/* Desktop Navigation */}
      <div className="hidden min-w-0 items-center gap-4 lg:flex xl:gap-6">
        <Link
          className="hidden rounded-md px-2 py-1 text-sm/6 text-gray-950 transition-all transform-gpu hover:scale-105 hover:bg-emerald-100 hover:text-emerald-900 dark:text-zinc-100 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-100"
          href="/use-cases"
        >
          Use Cases
        </Link>
        <Link
          className="rounded-md px-2 py-1 text-sm/6 text-gray-950 transition-all transform-gpu hover:scale-105 hover:bg-emerald-100 hover:text-emerald-900 dark:text-zinc-100 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-100"
          href="/guardrails"
        >
          Guardrails
        </Link>
        <Link
          className={navLinkClass}
          href="/bootcamp/login"
          title="AI Engineering Bootcamp"
        >
          <span className="hidden xl:inline">AI Engineering Bootcamp</span>
          <span className="xl:hidden">Bootcamp</span>
        </Link>
        <Link
          className="hidden rounded-md px-2 py-1 text-sm/6 text-gray-950 transition-all transform-gpu hover:scale-105 hover:bg-emerald-100 hover:text-emerald-900 dark:text-zinc-100 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-100"
          href="/agents"
        >
          Agents
        </Link>

        <div className="h-6 w-px bg-gray-950/10 dark:bg-white/15"></div>
        <Link
          href="/agents"
          className="flex flex-nowrap items-center gap-2 rounded-full px-3 py-2 text-xs/4 whitespace-nowrap text-gray-950 ring ring-gray-950/8 transition-transform transform-gpu hover:scale-105 hover:bg-gray-950/2 hover:ring-gray-950/10 @max-[22rem]:hidden dark:text-zinc-100 dark:ring-white/15 dark:hover:bg-white/5 dark:hover:ring-white/20"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            data-slot="icon"
            className="size-4 fill-sky-500"
          >
            <path
              fillRule="evenodd"
              d="M5 4a.75.75 0 0 1 .738.616l.252 1.388A1.25 1.25 0 0 0 6.996 7.01l1.388.252a.75.75 0 0 1 0 1.476l-1.388.252A1.25 1.25 0 0 0 5.99 9.996l-.252 1.388a.75.75 0 0 1-1.476 0L4.01 9.996A1.25 1.25 0 0 0 3.004 8.99l-1.388-.252a.75.75 0 0 1 0-1.476l1.388-.252A1.25 1.25 0 0 0 4.01 6.004l.252-1.388A.75.75 0 0 1 5 4ZM12 1a.75.75 0 0 1 .721.544l.195.682c.118.415.443.74.858.858l.682.195a.75.75 0 0 1 0 1.442l-.682.195a1.25 1.25 0 0 0-.858.858l-.195.682a.75.75 0 0 1-1.442 0l-.195-.682a1.25 1.25 0 0 0-.858-.858l-.682-.195a.75.75 0 0 1 0-1.442l.682-.195a1.25 1.25 0 0 0 .858-.858l.195-.682A.75.75 0 0 1 12 1ZM10 11a.75.75 0 0 1 .728.568.968.968 0 0 0 .704.704.75.75 0 0 1 0 1.456.968.968 0 0 0-.704.704.75.75 0 0 1-1.456 0 .968.968 0 0 0-.704-.704.75.75 0 0 1 0-1.456.968.968 0 0 0 .704-.704A.75.75 0 0 1 10 11Z"
              clipRule="evenodd"
            />
          </svg>
          <span className="font-medium">AI Agent Store</span>
        </Link>
        <Link
          className="hidden rounded-md px-2 py-1 text-sm/6 text-gray-950 transition-all transform-gpu hover:scale-105 hover:bg-emerald-100 hover:text-emerald-900 dark:text-zinc-100 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-100"
          href="/contact"
        >
          Contact
        </Link>
        <ThemeToggleButton />
        <Link
          className="rounded-full bg-gray-950 px-2.5 py-0.5 text-sm/6 font-medium text-white transition-transform transform-gpu hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950 dark:bg-zinc-100 dark:text-zinc-950 dark:focus-visible:outline-zinc-300"
          href="/contact"
        >
          Get Started
        </Link>
      </div>

      {/* Mobile / tablet: menu trigger (theme lives inside the drawer) */}
      <div className="flex shrink-0 items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="relative inline-grid size-9 place-items-center rounded-md text-gray-950 transition-transform transform-gpu hover:bg-gray-950/5 dark:text-zinc-100 dark:hover:bg-white/10"
          aria-expanded={mobileOpen}
          aria-controls={menuId}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 bg-zinc-950/40 lg:hidden"
            aria-label="Close menu"
            onClick={closeMobile}
          />
          <nav
            id={menuId}
            className="fixed inset-y-0 right-0 z-40 flex w-[min(100vw,18rem)] flex-col border-l border-gray-200 bg-white py-4 shadow-xl dark:border-white/10 dark:bg-zinc-950 lg:hidden"
            aria-label="Main navigation"
          >
            <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 pb-4 pt-2">
              <Link
                href="/guardrails"
                className="rounded-lg px-3 py-3 text-base font-medium text-gray-950 hover:bg-emerald-50 dark:text-zinc-100 dark:hover:bg-emerald-900/20"
                onClick={closeMobile}
              >
                Guardrails
              </Link>
              <Link
                href="/bootcamp/login"
                className="rounded-lg px-3 py-3 text-base font-medium text-gray-950 hover:bg-emerald-50 dark:text-zinc-100 dark:hover:bg-emerald-900/20"
                onClick={closeMobile}
              >
                AI Engineering Bootcamp
              </Link>
              <Link
                href="/agents"
                className="rounded-lg px-3 py-3 text-base font-medium text-gray-950 hover:bg-emerald-50 dark:text-zinc-100 dark:hover:bg-emerald-900/20"
                onClick={closeMobile}
              >
                AI Agent Store
              </Link>
            </div>
            <div className="mt-auto space-y-4 border-t border-gray-200 px-4 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-3 px-1">
                <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">Thème</span>
                <ThemeToggleButton />
              </div>
              <Link
                href="/contact"
                className="flex w-full items-center justify-center rounded-full bg-gray-950 py-2.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                onClick={closeMobile}
              >
                Get Started
              </Link>
            </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
