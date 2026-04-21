"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { staggerContainerVariants, staggerItemVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface CallToActionFeature {
  title: string;
  color: string;
  description: string;
}

interface CallToActionCard {
  name: string;
  subtitle: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  theme: "light" | "dark";
}

interface CallToActionSectionProps {
  title: string;
  description: string;
  subTitle: string;
  features: CallToActionFeature[];
  cards: CallToActionCard[];
  className?: string;
}

export function CallToActionSection({
  title,
  description,
  subTitle,
  features,
  cards,
  className = "mt-24 sm:mt-32 lg:mt-40",
}: CallToActionSectionProps) {
  const reduced = useReducedMotion();

  return (
    <SectionReveal className={`line-y ${className}`}>
      {(title || description) && (
        <div className="px-4 py-2 sm:px-2">
          {subTitle && (
            <p className="text-pink-500 font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty lg:absolute lg:-left-10 lg:top-0 lg:-translate-x-full lg:-translate-y-full lg:origin-bottom-right lg:-rotate-90 lg:pr-2 dark:text-pink-400">
              {subTitle}
            </p>
          )}
          {title && (
            <h2 className="max-w-3xl font-display text-3xl font-semibold tracking-tight text-pretty text-app-heading md:text-2.5xl/14 dark:text-zinc-50">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-4 max-w-2xl text-base/7 text-app-muted dark:text-zinc-400">{description}</p>
          )}
        </div>
      )}

      <div className="line-y mt-10 grid grid-cols-1 gap-x-10 xl:mt-15 xl:grid-cols-2">
        <motion.div
          className="grid grid-cols-1 px-4 py-12 sm:px-12 lg:max-xl:grid-cols-2 lg:max-xl:gap-x-12 lg:max-xl:py-16 xl:border-r xl:border-app-border/80 dark:xl:border-white/[0.08]"
          variants={staggerContainerVariants(reduced, 0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {features.map((feature) => (
            <motion.div key={feature.title} className="flex gap-4 sm:gap-8" variants={staggerItemVariants(reduced)}>
              <div className="flex flex-col">
                <svg className="w-20 shrink-0 sm:w-30" aria-hidden fill="none" viewBox="0 0 120 72">
                  <path
                    className="fill-app-surface dark:fill-zinc-800"
                    d="M56.095 7 8.464 34.5c-.957.553-1.435 1.276-1.435 2v3c0 .724.478 1.448 1.435 2L56.095 69c1.913 1.105 5.015 1.105 6.928 0l47.632-27.5c.956-.552 1.435-1.276 1.435-2v-3c-.001-.724-.479-1.447-1.435-2L63.023 7c-1.913-1.104-5.015-1.104-6.928 0"
                  />
                  <path stroke="currentColor" strokeOpacity="0.35" d="M112.09 36.5c-.001-.724-.479-1.447-1.435-2L63.023 7c-1.913-1.104-5.015-1.104-6.928 0L8.464 34.5c-.957.553-1.435 1.276-1.435 2m105.061 0c0 .724-.479 1.448-1.435 2L63.023 66c-1.913 1.105-5.015 1.105-6.928 0L8.464 38.5c-.957-.552-1.435-1.276-1.435-2m105.061 0v3c0 .724-.479 1.448-1.435 2L63.023 69c-1.913 1.105-5.015 1.105-6.928 0L8.464 41.5c-.957-.552-1.435-1.276-1.435-2v-3" />
                </svg>
                <div className="-my-2 grid h-full w-full flex-1 grid-cols-[1px_1fr_1px_1fr_1px] grid-rows-[1.25rem_1.25rem_1.25rem_auto_1.25rem] px-3 sm:-my-4 sm:px-4 lg:max-xl:hidden">
                  <div className="col-start-1 row-span-3 row-start-1 border-r border-app-border/60 dark:border-white/10" />
                  <div className="col-start-3 row-start-2 border-r border-app-border/60 dark:border-white/10" />
                  <div className="col-start-4 row-span-3 row-start-1 border-r border-app-border/60 dark:border-white/10" />
                  <div className="col-start-1 row-span-2 row-start-4 border-r border-dashed border-app-border/50 dark:border-white/10" />
                  <div className="col-start-3 row-span-2 row-start-3 border-r border-dashed border-app-border/50 dark:border-white/10" />
                  <div className="col-start-4 row-span-2 row-start-4 border-r border-dashed border-app-border/50 dark:border-white/10" />
                </div>
              </div>
              <div className="pb-10">
                <p
                  className={cn(
                    "font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty",
                    {
                      "text-[#35d399]": feature.color === "indigo",
                      "text-sky-500": feature.color === "sky",
                      "text-pink-500": feature.color === "pink",
                      "text-violet-500": feature.color === "violet",
                    }
                  )}
                >
                  {feature.title}
                </p>
                <p className="mt-2 max-w-xl text-sm/8 text-app-muted dark:text-zinc-400">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="grid grid-cols-1 gap-2 bg-app-heading/[0.04] py-[calc(theme(spacing.2)+1px)] max-xl:-mx-px max-xl:px-[calc(theme(spacing.2)+1px)] xl:-mr-px xl:border-l xl:border-app-border/80 xl:pl-2 xl:pr-[calc(theme(spacing.2)+1px)] dark:bg-white/[0.04] dark:xl:border-white/[0.08]"
          variants={staggerContainerVariants(reduced, 0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {cards.map((card) => (
            <motion.div
              key={card.name}
              variants={staggerItemVariants(reduced)}
              whileHover={reduced ? undefined : { scale: 1.01 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className={cn(
                "glass-panel flex items-center rounded-[var(--radius-card,1.125rem)] p-6 sm:rounded-3xl sm:p-10",
                {
                  "bg-app-surface/95": card.theme === "light",
                  "bg-zinc-900/95 text-white dark:bg-zinc-950/95": card.theme === "dark",
                }
              )}
            >
              <div>
                <p
                  className={cn("font-mono text-[20px]/6 font-bold uppercase tracking-widest text-pretty", {
                    "text-app-muted": card.theme === "light",
                    "text-zinc-400": card.theme === "dark",
                  })}
                >
                  {card.name}
                </p>
                <p className="mt-2 font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-[#35d399]">
                  {card.subtitle}
                </p>
                <p
                  className={cn("mt-2 text-base/6", {
                    "text-app-heading": card.theme === "light",
                    "text-white": card.theme === "dark",
                  })}
                >
                  {card.description}
                </p>
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-6">
                    <Link
                      href={card.buttonLink}
                      className={cn(
                        "btn-luxe-primary inline-flex justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition",
                        {
                          "bg-app-heading text-white hover:bg-app-heading/90 dark:bg-zinc-100 dark:text-zinc-900":
                            card.theme === "light",
                          "bg-white text-app-heading hover:bg-zinc-100 dark:bg-zinc-100 dark:text-zinc-900":
                            card.theme === "dark",
                        }
                      )}
                    >
                      {card.buttonText}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionReveal>
  );
}
