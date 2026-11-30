import { Github } from "lucide-react";
import { SITE_CONTENT } from "@/i18n/site-content";
import type { Locale } from "@/i18n/locales";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { SITE } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  const content = SITE_CONTENT[locale];

  return (
    <footer className="mt-20 border-t border-rule">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-10 text-[13px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-2">{content.footer.made}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={SITE.github}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-ink-2 transition-colors hover:text-ink"
          >
            <Github aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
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
    </footer>
  );
}
