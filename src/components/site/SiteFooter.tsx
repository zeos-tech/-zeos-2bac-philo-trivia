import Link from "next/link";
import { GitHubMark } from "@/components/ui/GitHubMark";
import { SITE_CONTENT } from "@/i18n/site-content";
import type { Locale } from "@/i18n/locales";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { SITE } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  const content = SITE_CONTENT[locale];

  return (
    <footer className="mt-20 border-t border-rule">
      <div className="mx-auto w-full max-w-6xl px-6 py-10 text-[13px] text-ink-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-2">{content.footer.made}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={SITE.github}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-ink-2 transition-colors hover:text-ink"
          >
            <GitHubMark className="h-4 w-4" />
            {content.footer.openSource}
          </a>
          <span>{content.footer.license}</span>
          <span>{SITE.brand}</span>
          <LocaleSwitcher
            locale={locale}
            label={SITE_CONTENT[locale].chrome.nav.language}
            variant="full"
          />
        </div>
      </div>

        <nav
          aria-label={content.footer.legalLabel}
          className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-rule pt-4"
        >
          <Link href="/privacy/" className="transition-colors hover:text-ink">
            {content.footer.privacy}
          </Link>
          <Link href="/terms/" className="transition-colors hover:text-ink">
            {content.footer.terms}
          </Link>
          <Link
            href="/accessibility/"
            className="transition-colors hover:text-ink"
          >
            {content.footer.accessibility}
          </Link>
          <Link href="/sources/" className="transition-colors hover:text-ink">
            {content.footer.sources}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
