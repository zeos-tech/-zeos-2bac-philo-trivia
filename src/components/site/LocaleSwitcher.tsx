import Link from "next/link";
import {
  LOCALE_CONFIG,
  LOCALE_LABEL,
  LOCALES,
  localePath,
  type Locale,
} from "@/i18n/locales";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({
  locale,
  label,
  variant = "compact",
}: {
  locale: Locale;
  label: string;
  variant?: "compact" | "full";
}) {
  const compact = variant === "compact";

  return (
    <span
      aria-label={label}
      className={cn("flex items-center", compact ? "gap-1" : "gap-3")}
    >
      {LOCALES.map((item) => (
        <Link
          key={item}
          href={localePath(item)}
          hrefLang={LOCALE_CONFIG[item].hreflang}
          aria-current={item === locale ? "page" : undefined}
          title={LOCALE_LABEL[item]}
          className={cn(
            "rounded-md transition-colors",
            compact
              ? "px-1.5 py-1 font-mono text-[13px]"
              : "text-[13px]",
            item === locale
              ? "text-ink"
              : "text-ink-3 hover:text-ink",
          )}
        >
          {item}
        </Link>
      ))}
    </span>
  );
}
