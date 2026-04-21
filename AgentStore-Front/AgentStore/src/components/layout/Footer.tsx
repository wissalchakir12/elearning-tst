import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="section-wave-top relative col-start-3 row-start-2 mt-32 max-sm:col-span-full max-sm:col-start-1 @container w-full border-t border-app-border/80 bg-app-bg px-4 py-20 sm:px-2 dark:border-white/[0.08]">
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <span className="font-display text-2xl font-semibold tracking-tight text-app-heading dark:text-zinc-50">
              <span>Talent</span>
              <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                Performer
              </span>
            </span>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-app-muted dark:text-zinc-400">
              Custom AI solutions built for enterprise scale — agents, guardrails, and delivery you can trust.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-app-heading dark:text-zinc-200">Product</h4>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/agents"
                  className="text-sm text-app-muted transition hover:text-app-primary dark:text-zinc-400 dark:hover:text-emerald-400"
                >
                  Agent Store
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-app-heading dark:text-zinc-200">Company</h4>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-app-muted transition hover:text-app-primary dark:text-zinc-400 dark:hover:text-emerald-400"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-app-heading dark:text-zinc-200">Connect</h4>
            <p className="mt-4 text-sm leading-relaxed text-app-muted dark:text-zinc-400">
              Get in touch to learn more about how AI agents can transform your business.
            </p>
          </div>
        </div>

        <div className="mt-14 border-t border-app-border/80 pt-8 dark:border-white/[0.08]">
          <p className="text-center text-sm text-app-muted dark:text-zinc-500">
            © {currentYear} Agent Store. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
