import Link from "next/link";
import type { Crumb } from "@/lib/breadcrumbs";

export function Breadcrumbs({
  items,
  label,
}: {
  items: Crumb[];
  label: string;
}) {
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center gap-2 pt-2 text-[13px] text-ink-3"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span
            key={`${item.href}-${item.name}`}
            className="flex items-center gap-2"
          >
            {isLast ? (
              <span aria-current="page" className="text-ink-2">
                {item.name}
              </span>
            ) : (
              <>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-ink"
                >
                  {item.name}
                </Link>
                <span aria-hidden="true" className="text-rule-strong">
                  /
                </span>
              </>
            )}
          </span>
        );
      })}
    </nav>
  );
}
