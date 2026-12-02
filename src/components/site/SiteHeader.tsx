import Link from "next/link";
import { GitHubMark } from "@/components/ui/GitHubMark";
import { localePath, type Locale } from "@/i18n/locales";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { SITE_CONTENT } from "@/i18n/site-content";
import { SITE } from "@/lib/site";

export function SiteHeader({ locale }: { locale: Locale }) {
  const chrome = SITE_CONTENT[locale].chrome;
  const nav = chrome.nav;

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href={localePath(locale)}
          className="flex items-baseline gap-2 rounded-lg leading-none"
        >
          <span className="font-reading text-lg text-ink">{SITE.name}</span>
          <span className="hidden text-[13px] text-ink-3 sm:inline">
            {SITE.brand}
          </span>
        </Link>

        <nav
          aria-label={chrome.navLabel}
          className="flex items-center gap-1 text-sm"
        >
          <Link
            href={`${localePath(locale)}#curriculum`}
            data-marketing
            className="rounded-lg px-3 py-2 text-ink-2 transition-colors hover:bg-well hover:text-ink"
          >
            {nav.curriculum}
          </Link>
          <Link
            href={`${localePath(locale)}#faq`}
            data-marketing
            className="hidden rounded-lg px-3 py-2 text-ink-2 transition-colors hover:bg-well hover:text-ink sm:inline"
          >
            {nav.faq}
          </Link>

          <span aria-hidden="true" className="mx-2 h-4 w-px bg-rule" />

          <LocaleSwitcher locale={locale} label={nav.language} />

          <ThemeToggle locale={locale} />

          <a
            href={SITE.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="ms-1 hidden rounded-lg p-2 text-ink-3 transition-colors hover:bg-well hover:text-ink sm:inline-flex"
          >
            <GitHubMark className="h-4 w-4" />
          </a>
        </nav>
      </div>
    </header>
  );
}
