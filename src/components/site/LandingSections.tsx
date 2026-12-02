import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { getLevelCopy, getModuleCopy } from "@/i18n/curriculum-copy";
import { MODULE_PAGE_COPY, questionCountLabel } from "@/i18n/labels";
import type { SiteContent } from "@/i18n/site-content";
import { MODULE_PAGE_LOCALES, type Locale } from "@/i18n/locales";
import {
  LEVELS,
  MODULES_BY_LEVEL,
  modulePath,
} from "@/lib/curriculum";
import { getExplanation } from "@/lib/explanations";
import { buttonStyles } from "@/components/ui/Button";
import { StartQuizButton } from "@/components/game/StartQuizButton";
import { PenMark } from "@/components/ui/PenMark";
import type { Module, Question } from "@/types";

const FORWARD = "h-4 w-4 shrink-0 rtl:-scale-x-100";

/**
 * The hero shows the product itself: a real question from the curriculum being
 * marked, with the explanation in the margin. No invented data, no stock scene.
 */
function ExamPreview() {
  const owner = MODULES_BY_LEVEL["2nd-bac"][0] as Module;
  const question = (owner.quiz?.[0] ?? null) as Question | null;
  if (!question) return null;

  const explanation = getExplanation(owner.id, question.id);

  return (
    <figure className="relative" dir="rtl" lang="ar">
      <div className="sheet lift overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3">
          <span className="text-[13px] text-ink-3">
            سؤال <span className="tnum">01</span>
          </span>
          <span className="text-[13px] text-ink-3">
            {owner.title} · {question.category}
          </span>
        </div>

        <div className="px-5 py-5">
          <p className="font-reading text-xl leading-[1.6] text-ink">
            {question.question}
          </p>

          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {question.options.map((option, index) => {
              const isCorrect = index === question.correctAnswer;

              return (
                <li
                  key={option}
                  className="flex items-center gap-3 py-2.5 text-[15px]"
                >
                  <span
                    aria-hidden="true"
                    className="font-mono text-[13px] text-ink-3 tnum"
                  >
                    {index + 1}
                  </span>
                  <span
                    className={
                      isCorrect ? "flex-1 text-ink" : "flex-1 text-ink-2"
                    }
                  >
                    {option}
                  </span>
                  {isCorrect && (
                    <PenMark
                      kind="correct"
                      className="h-4 w-4 text-correct"
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {explanation && (
            <div className="margin-note mt-4">
              <p className="text-[13px] font-medium text-pen">
                {MODULE_PAGE_COPY.explanationLabel}
              </p>
              <p className="mt-1 line-clamp-3 font-reading text-[15px] leading-[1.75] text-ink-2">
                {explanation}
              </p>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] text-ink-3">
        {owner.title} — {questionCountLabel("ar", owner.quiz?.length ?? 0)}
      </figcaption>
    </figure>
  );
}

export function Hero({
  content,
  playHref,
  canStart = false,
}: {
  content: SiteContent;
  playHref: string;
  canStart?: boolean;
}) {
  return (
    <section data-marketing className="mx-auto w-full max-w-6xl px-6 pb-16 pt-14 lg:pt-20">
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
        <div>
          <p className="text-[13px] text-ink-3">
            {content.hero.eyebrow}
          </p>

          <h1 className="mt-4 text-[34px] leading-[1.25] sm:text-[44px] lg:text-[52px]">
            {content.hero.title}
          </h1>
          <p className="mt-2 text-[17px] text-ink-2 sm:text-lg">
            {content.hero.titleLine2}
          </p>

          <p className="mt-5 max-w-xl text-base leading-[1.8] text-ink-2">
            {content.hero.subtitle}
          </p>

          {content.hero.note && (
            <p className="mt-4 max-w-xl text-[13px] leading-[1.7] text-ink-3">
              {content.hero.note}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {canStart ? (
              <StartQuizButton label={content.hero.primaryCta} />
            ) : (
              <Link href={playHref} className={buttonStyles({ size: "lg" })}>
                {content.hero.primaryCta}
              </Link>
            )}
            <a
              href="#curriculum"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              {content.hero.secondaryCta}
            </a>
          </div>
        </div>

        <ExamPreview />
      </div>
    </section>
  );
}

export function StatsGrid({ content }: { content: SiteContent }) {
  return (
    <section
      aria-label={content.hero.title}
      data-marketing
      className="mx-auto w-full max-w-6xl px-6"
    >
      <dl className="grid grid-cols-2 gap-y-6 border-y border-rule py-6 sm:grid-cols-4">
        {content.stats.map((stat, index) => (
          <div
            key={stat.label}
            className={
              index > 0
                ? "sm:border-s sm:border-rule sm:ps-6"
                : undefined
            }
          >
            <dd className="font-mono text-2xl text-ink tnum">
              {stat.value}
            </dd>
            <dt className="mt-1 text-[13px] text-ink-3">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionHead({
  title,
  intro,
  id,
}: {
  title: string;
  intro?: string;
  id?: string;
}) {
  return (
    <div id={id} className="max-w-2xl scroll-mt-8">
      <h2 className="text-[26px] sm:text-[30px]">{title}</h2>
      {intro && (
        <p className="mt-3 text-[15px] leading-[1.8] text-ink-2">{intro}</p>
      )}
    </div>
  );
}

export function FeatureGrid({ content }: { content: SiteContent }) {
  return (
    <section data-marketing className="mx-auto w-full max-w-6xl px-6 py-20">
      <SectionHead
        title={content.features.title}
        intro={content.features.intro}
      />

      <ul className="mt-10 grid gap-x-16 border-t border-rule sm:grid-cols-2">
        {content.features.items.map((item) => (
          <li key={item.title} className="border-b border-rule py-5">
            <h3 className="text-base text-ink">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-[1.8] text-ink-2">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CurriculumList({
  content,
  locale,
}: {
  content: SiteContent;
  locale: Locale;
}) {
  const canLink = MODULE_PAGE_LOCALES.includes(locale);

  return (
    <section
      id="curriculum"
      data-marketing
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-20"
    >
      <SectionHead
        title={content.curriculum.title}
        intro={content.curriculum.intro}
      />

      <div className="mt-10 grid gap-10 border-t border-rule pt-8 md:grid-cols-3">
        {LEVELS.map((level) => (
          <div key={level.id}>
            <h3 className="text-lg text-ink">
              {getLevelCopy(locale, level.id).title}
            </h3>
            <p className="mt-1 text-[13px] leading-[1.7] text-ink-3">
              {getLevelCopy(locale, level.id).description}
            </p>

            <ul className="mt-5">
              {MODULES_BY_LEVEL[level.id].map((module) => {
                const copy = getModuleCopy(locale, module);
                const count = module.quiz?.length ?? 0;

                return (
                  <li
                    key={module.id}
                    className="border-b border-rule last:border-b-0"
                  >
                    {canLink ? (
                      <Link
                        href={modulePath(level.id, module.id)}
                        className="group -mx-2 block rounded-lg px-2 py-3 transition-colors hover:bg-well"
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <h4 className="font-reading text-[15px] text-ink transition-colors group-hover:text-pen">
                            {copy.title ?? module.title}
                          </h4>
                          <span className="shrink-0 text-[13px] text-ink-3">
                            {questionCountLabel(locale, count)}
                          </span>
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 text-[13px] text-ink-3">
                          صفحة المحور
                          <ChevronRight aria-hidden="true" className={FORWARD} />
                        </span>
                      </Link>
                    ) : (
                      <div className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <h4 className="font-reading text-[15px] text-ink">
                            {copy.title ?? module.title}
                          </h4>
                          <span className="shrink-0 text-[13px] text-ink-3">
                            {questionCountLabel(locale, count)}
                          </span>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks({ content }: { content: SiteContent }) {
  return (
    <section data-marketing className="mx-auto w-full max-w-6xl px-6 py-20">
      <SectionHead title={content.how.title} />

      <ol className="mt-8 grid gap-8 border-t border-rule pt-8 sm:grid-cols-3">
        {content.how.steps.map((step, index) => (
          <li key={step.title}>
            <span className="font-mono text-[13px] text-pen tnum">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 text-base text-ink">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-[1.8] text-ink-2">
              {step.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FaqSection({ content }: { content: SiteContent }) {
  return (
    <section
      id="faq"
      data-marketing
      className="mx-auto w-full max-w-3xl scroll-mt-8 px-6 py-20"
    >
      <SectionHead title={content.faq.title} intro={content.faq.intro} />

      <div className="mt-8 border-t border-rule">
        {content.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-rule">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] text-ink">
              {item.q}
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 ease-out group-open:rotate-180"
              />
            </summary>
            <p className="pb-5 pe-8 text-sm leading-[1.8] text-ink-2">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
