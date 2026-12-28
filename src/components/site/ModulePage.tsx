import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { PageSeo } from "@/components/site/PageSeo";
import { SampleQuestionCard } from "@/components/site/SampleQuestionCard";
import { ModuleMiniQuiz } from "@/components/site/ModuleMiniQuiz";
import { getLevelCopy, getModuleCopy } from "@/i18n/curriculum-copy";
import { playHref } from "@/lib/routes";
import {
  conceptCountLabel,
  MODULE_PAGE_COPY,
  questionCountLabel,
} from "@/i18n/labels";
import { localePath, MODULE_PAGE_LOCALES } from "@/i18n/locales";
import { SITE_CONTENT } from "@/i18n/site-content";
import { moduleCrumbs } from "@/lib/breadcrumbs";
import {
  getCategoryCounts,
  getMiniQuizQuestions,
  getSampleQuestions,
  MODULES_BY_LEVEL,
  conceptPath,
  modulePath,
  type LevelId,
} from "@/lib/curriculum";
import { buttonStyles } from "@/components/ui/Button";
import { SITE } from "@/lib/site";
import { challengeHref } from "@/lib/challenge";
import type { Module } from "@/types";

/**
 * One indexable page per curriculum module: overview, question distribution,
 * worked examples with explanations, and related modules.
 */
export function ModulePage({
  level,
  module,
}: {
  level: LevelId;
  module: Module;
}) {
  const locale = MODULE_PAGE_LOCALES[0];
  const copy = getModuleCopy(locale, module);
  const levelTitle = getLevelCopy(locale, level).title;
  const count = module.quiz?.length ?? 0;
  const categories = getCategoryCounts(module);
  const samples = getSampleQuestions(module, 4);
  const miniQuiz = getMiniQuizQuestions(
    module,
    samples.map((item) => item.id),
    5,
  );
  const related = MODULES_BY_LEVEL[level]
    .filter((item) => item.id !== module.id)
    .slice(0, 3);
  const crumbs = moduleCrumbs(locale, level, module);
  const chrome = SITE_CONTENT[locale].chrome;
  const conceptNames = module.concepts
    .map((concept) => concept.name)
    .join("، ");

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pb-8">
      <PageSeo
        locale={locale}
        page="module"
        level={level}
        module={module}
        breadcrumbs={crumbs}
      />

      <Breadcrumbs items={crumbs} label={chrome.breadcrumbLabel} />

      <header className="pt-6">
        <p className="text-[13px] text-ink-3">{levelTitle}</p>
        <h1 className="mt-2 text-[30px] sm:text-[36px]">{copy.title}</h1>
        <p className="mt-3 text-base leading-[1.8] text-ink-2">
          {copy.description}
        </p>
        <p className="mt-2 text-[13px] text-ink-3 tnum">
          {questionCountLabel(locale, count)} ·{" "}
          {conceptCountLabel(categories.length)}
        </p>
        <p className="mt-3 text-[13px] leading-[1.8] text-ink-3">
          {MODULE_PAGE_COPY.conceptsIntro(
            conceptNames,
            levelTitle,
            questionCountLabel(locale, count),
            conceptCountLabel(categories.length),
          )}
        </p>
      </header>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rule bg-sheet px-5 py-4">
        <p className="text-[13px] leading-[1.7] text-ink-2">
          {MODULE_PAGE_COPY.startNote}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={challengeHref(module.id)}
            className={buttonStyles({ variant: "outline", className: "shrink-0" })}
          >
            {MODULE_PAGE_COPY.challengeCta}
          </Link>
          <Link
            href={playHref(module.id)}
            className={buttonStyles({ className: "shrink-0" })}
          >
            <Play aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            {MODULE_PAGE_COPY.startCta}
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.categoriesTitle}</h2>
        <p className="mt-1 text-[13px] text-ink-3">
          {MODULE_PAGE_COPY.categoriesIntro}
        </p>

        <ul className="mt-4 border-t border-rule">
          {categories.map((category, index) => {
            const percent = Math.round((category.count / count) * 100);
            const isLargest = index === 0;

            return (
              <li key={category.name} className="border-b border-rule py-3">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink">{category.name}</span>
                  <span className="font-mono text-[13px] text-ink-3 tnum">
                    {category.count} · {percent}%
                  </span>
                </div>
                <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-rule">
                  <div
                    className={
                      isLargest ? "h-full bg-pen" : "h-full bg-ink-3"
                    }
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.samplesTitle}</h2>
        <p className="mt-1 text-[13px] text-ink-3">
          {MODULE_PAGE_COPY.samplesIntro}
        </p>

        <div className="mt-4 space-y-4">
          {samples.map((question, index) => (
            <SampleQuestionCard
              key={question.id}
              moduleId={module.id}
              question={question}
              index={index}
            />
          ))}
        </div>

        <p className="mt-4 text-[13px] leading-[1.8] text-ink-3">
          {MODULE_PAGE_COPY.bankNote(count)}
        </p>
      </section>

      {miniQuiz.length > 0 && (
        <section className="mt-12">
          <ModuleMiniQuiz moduleId={module.id} questions={miniQuiz} />
        </section>
      )}

      {module.concepts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.conceptsTitle}</h2>
          <dl className="mt-2 border-t border-rule">
            {module.concepts.map((concept) => (
              <div key={concept.id} className="border-b border-rule py-3">
                <dt className="text-sm text-ink">
                  <Link
                    href={conceptPath(level, module.id, concept.id)}
                    className="transition-colors hover:text-pen"
                  >
                    {concept.name}
                  </Link>
                </dt>
                {concept.description &&
                  concept.description !== concept.name && (
                    <dd className="mt-0.5 text-[13px] leading-[1.75] text-ink-2">
                      {concept.description}
                    </dd>
                  )}
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.relatedTitle}</h2>
          <ul className="mt-2 border-t border-rule">
            {related.map((item) => {
              const itemCopy = getModuleCopy(locale, item);

              return (
                <li key={item.id} className="border-b border-rule">
                  <Link
                    href={modulePath(level, item.id)}
                    className="flex items-baseline justify-between gap-4 py-3 text-sm text-ink transition-colors hover:text-pen"
                  >
                    <span>{itemCopy.title ?? item.title}</span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-[13px] text-ink-3 tnum">
                      {item.quiz?.length ?? 0}
                      <ChevronRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rtl:-scale-x-100"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-12 border-t border-rule pt-6">
        <Link
          href={`${localePath(locale)}#curriculum`}
          className="text-sm text-ink-2 transition-colors hover:text-ink"
        >
          {MODULE_PAGE_COPY.allModules}
        </Link>
        <p className="mt-2 max-w-lg text-[13px] leading-[1.8] text-ink-3">
          {MODULE_PAGE_COPY.disclaimer}
        </p>
        <a
          href={`${SITE.github}/issues/new?template=content-fix.yml`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-[13px] text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          وجدت خطأ في المحتوى؟ اقترح تصحيحاً
        </a>
      </div>
    </div>
  );
}
