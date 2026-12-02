import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";
import { SITE_CONTENT } from "@/i18n/site-content";
import {
  CurriculumList,
  FaqSection,
  FeatureGrid,
  Hero,
  HowItWorks,
  StatsGrid,
} from "@/components/site/LandingSections";
import { PageSeo } from "@/components/site/PageSeo";
import { ExamMode } from "@/components/game/ExamMode";

/**
 * The shared landing composition. The Arabic page passes the game islands as
 * `dashboard` and `game`; the FR/EN pages only pass copy.
 *
 * The app itself sits in a worksheet: the progress rail on the reading start,
 * the quiz in the fluid column. That is a real app shell on desktop instead of
 * a narrow strip in the middle of a marketing page.
 */
export function LandingPage({
  locale,
  dashboard,
  game,
  playHref = "/",
  showStats = true,
}: {
  locale: Locale;
  dashboard?: ReactNode;
  game?: ReactNode;
  playHref?: string;
  showStats?: boolean;
}) {
  const content = SITE_CONTENT[locale];

  return (
    <>
      <PageSeo locale={locale} page="landing" />
      <Hero content={content} playHref={playHref} canStart={Boolean(game)} />
      {showStats && <StatsGrid content={content} />}
      {dashboard && game && (
        <section className="mx-auto w-full max-w-6xl px-6 pt-10">
          <ExamMode />
          <div
            data-worksheet
            className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-12"
          >
            <div data-rail>{dashboard}</div>
            <div className="min-w-0">{game}</div>
          </div>
        </section>
      )}
      <FeatureGrid content={content} />
      <CurriculumList content={content} locale={locale} />
      <HowItWorks content={content} />
      <FaqSection content={content} />
    </>
  );
}
