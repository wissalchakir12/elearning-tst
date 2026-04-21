import Link from 'next/link';

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-zinc-600">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const content =
            item.href && !isLast ? (
              <Link
                href={item.href}
                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-zinc-950' : undefined}>
                {item.label}
              </span>
            );

          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
              {idx > 0 ? <span className="text-zinc-400">›</span> : null}
              {content}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

