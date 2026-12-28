import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { PageSeo } from "@/components/site/PageSeo";
import { SampleQuestionCard } from "@/components/site/SampleQuestionCard";
import { ModuleMiniQuiz } from "@/components/site/ModuleMiniQuiz";
import { buttonStyles } from "@/components/ui/Button";
import { SITE } from "@/lib/site";
import { getLevelCopy, getModuleCopy } from "@/i18n/curriculum-copy";
import { CONCEPT_PAGE_COPY, MODULE_PAGE_COPY } from "@/i18n/labels";
import { MODULE_PAGE_LOCALES } from "@/i18n/locales";
import { SITE_CONTENT } from "@/i18n/site-content";
import { conceptCrumbs } from "@/lib/breadcrumbs";
import {
  conceptPath,
  modulePath,
  questionsForConcept,
  type LevelId,
} from "@/lib/curriculum";
import { playHref } from "@/lib/routes";
import type { Concept, Module } from "@/types";

/**
 * One page per curriculum concept: the stance, the philosopher, real questions
 * with their corrections, and a five-question mini quiz.
 */
export function ConceptPage({
  level,
  module,
  concept,
}: {
  level: LevelId;
  module: Module;
  concept: Concept;
}) {
  const locale = MODULE_PAGE_LOCALES[0];
  const moduleCopy = getModuleCopy(locale, module);
  const levelTitle = getLevelCopy(locale, level).title;
  const crumbs = conceptCrumbs(locale, level, module, concept);
  const chrome = SITE_CONTENT[locale].chrome;
  const allQuestions = questionsForConcept(module, concept, 999);
  const questions = allQuestions.slice(0, 8);
  const examples = questions.slice(0, 3);
  const miniQuiz = questions.slice(3, 8);
  const lead =
    concept.content && concept.content !== concept.name
      ? concept.content
      : concept.description !== concept.name
        ? concept.description
        : null;
  const related = module.concepts.filter((item) => item.id !== concept.id);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pb-8">
      <PageSeo
        locale={locale}
        page="concept"
        level={level}
        module={module}
        concept={concept}
        breadcrumbs={crumbs}
      />

      <Breadcrumbs items={crumbs} label={chrome.breadcrumbLabel} />

      <header className="pt-6">
        <p className="text-[13px] text-ink-3">
          {levelTitle} · {moduleCopy.title}
        </p>
        <h1 className="mt-2 text-[30px] sm:text-[36px]">{concept.name}</h1>
        {lead && (
          <p className="mt-3 text-base leading-[1.8] text-ink-2">{lead}</p>
        )}
        <p className="mt-2 text-[13px] text-ink-3 tnum">
          {CONCEPT_PAGE_COPY.questionsInConcept(allQuestions.length)}
        </p>
      </header>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rule bg-sheet px-5 py-4">
        <p className="text-[13px] leading-[1.7] text-ink-2">
          {MODULE_PAGE_COPY.startNote}
        </p>
        <Link
          href={playHref(module.id)}
          className={buttonStyles({ className: "shrink-0" })}
        >
          <Play aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          {CONCEPT_PAGE_COPY.moduleCta}
        </Link>
      </section>

      {module.philosopher && (
        <section className="mt-12">
          <h2 className="text-lg text-ink">
            {CONCEPT_PAGE_COPY.philosopherTitle}
          </h2>
          <div className="mt-2 border-t border-rule pt-4">
            <p className="font-reading text-xl text-ink">
              {module.philosopher.name}
            </p>
            <p className="mt-0.5 text-[13px] text-ink-3">
              {module.philosopher.era}
            </p>
            <blockquote className="margin-note mt-3">
              <p className="font-reading text-lg leading-[1.8] text-ink">
                «{module.philosopher.quote}»
              </p>
            </blockquote>
            <p className="mt-3 text-sm leading-[1.85] text-ink-2">
              {module.philosopher.bio}
            </p>
          </div>
        </section>
      )}

      {examples.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg text-ink">
            {CONCEPT_PAGE_COPY.examplesTitle}
          </h2>
          <p className="mt-1 text-[13px] text-ink-3">
            {CONCEPT_PAGE_COPY.examplesIntro}
          </p>
          <div className="mt-4 space-y-4">
            {examples.map((question, index) => (
              <SampleQuestionCard
                key={question.id}
                moduleId={module.id}
                question={question}
                index={index}
              />
            ))}
          </div>
        </section>
      )}

      {miniQuiz.length > 0 && (
        <section className="mt-12">
          <ModuleMiniQuiz moduleId={module.id} questions={miniQuiz} />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg text-ink">{CONCEPT_PAGE_COPY.relatedTitle}</h2>
          <ul className="mt-2 border-t border-rule">
            {related.map((item) => (
              <li key={item.id} className="border-b border-rule">
                <Link
                  href={conceptPath(level, module.id, item.id)}
                  className="flex items-baseline justify-between gap-4 py-3 text-sm text-ink transition-colors hover:text-pen"
                >
                  <span>{item.name}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-ink-3 rtl:-scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12 border-t border-rule pt-6">
        <Link
          href={modulePath(level, module.id)}
          className="text-sm text-ink-2 transition-colors hover:text-ink"
        >
          {CONCEPT_PAGE_COPY.backToModule}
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
