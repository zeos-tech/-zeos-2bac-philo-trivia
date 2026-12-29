import type { ReactNode } from "react";
import Script from "next/script";
import { CloudflareAnalytics } from "@/components/site/CloudflareAnalytics";
import { ServiceWorkerRegistrar } from "@/components/site/ServiceWorkerRegistrar";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { amiri, plexArabic, plexMono } from "@/lib/fonts";
import { HTML_LANG, TEXT_DIR, type Locale } from "@/i18n/locales";
import { SITE_CONTENT } from "@/i18n/site-content";

/**
 * Shared <html>/<body> shell. Each locale has its own root layout so that
 * `lang` and `dir` are correct in the server-rendered HTML (crawlers rely on
 * this; client-side patching would not be enough).
 */
export function RootShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <html
      lang={HTML_LANG[locale]}
      dir={TEXT_DIR[locale]}
      className={`${plexArabic.variable} ${plexMono.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink antialiased">
        {/* Runs before the page paints, so a pinned theme never flashes light.
            The lint rule targets the Pages Router; the App Router root layout is
            the supported place for a beforeInteractive script. */}
        {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
        <Script id="theme-boot" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("zeos-theme");if(t==="light"||t==="dark"){document.documentElement.style.colorScheme=t;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",t==="dark"?"#14120f":"#f6f1e7")})}}catch(e){}})()`}
        </Script>
        {/* Capture the install prompt before hydration so it is never missed. */}
        {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
        <Script id="install-boot" strategy="beforeInteractive">
          {`(function(){window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__zeosInstallPrompt=e;window.dispatchEvent(new Event("zeos-install-available"))})})()`}
        </Script>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-action focus:px-4 focus:py-2 focus:text-sm focus:text-on-action"
        >
          {SITE_CONTENT[locale].chrome.skip}
        </a>
        <SiteHeader locale={locale} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} />
        <CloudflareAnalytics />
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
