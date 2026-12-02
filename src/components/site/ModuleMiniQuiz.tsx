"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/Button";
import { PenMark } from "@/components/ui/PenMark";
import { Progress } from "@/components/ui/Progress";
import { MODULE_PAGE_COPY } from "@/i18n/labels";
import { getExplanation } from "@/lib/explanations";
import { playHref } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { Question } from "@/types";

/**
 * Five questions inline on a module page: the search visitor can try the
 * product before opening the app, and the correction is real content.
 */
export function ModuleMiniQuiz({
  moduleId,
  questions,
}: {
  moduleId: string;
  questions: Question[];
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  if (questions.length === 0) return null;

  const question = questions[index];
  const last = index + 1 >= questions.length;
  const explanation = submitted
    ? getExplanation(moduleId, question.id)
    : null;

  if (done) {
    return (
      <div className="sheet p-5 text-center">
        <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.miniDone}</h2>
        <p className="mt-2 font-mono text-2xl text-ink tnum">
          {correct}/{questions.length}
        </p>
        <p className="mx-auto mt-1 max-w-sm text-[13px] leading-[1.7] text-ink-3">
          {MODULE_PAGE_COPY.miniScoreNote}
        </p>
        <Link
          href={playHref(moduleId)}
          className={buttonStyles({ className: "mt-4" })}
        >
          {MODULE_PAGE_COPY.miniCta}
        </Link>
      </div>
    );
  }

  const confirm = () => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    if (selected === question.correctAnswer) setCorrect((value) => value + 1);
  };

  const next = () => {
    if (last) {
      setDone(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <div className="sheet p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg text-ink">{MODULE_PAGE_COPY.miniTitle}</h2>
        <span className="text-[13px] text-ink-3 tnum">
          سؤال {index + 1} من {questions.length}
        </span>
      </div>

      <Progress
        className="mt-3"
        value={((index + (submitted ? 1 : 0)) / questions.length) * 100}
        label={MODULE_PAGE_COPY.miniTitle}
      />

      <p className="mt-4 font-reading text-lg leading-[1.65] text-ink">
        {question.question}
      </p>

      <ul className="mt-3 divide-y divide-rule border-y border-rule">
        {question.options.map((option, optionIndex) => {
          const mark = submitted
            ? optionIndex === question.correctAnswer
              ? "correct"
              : optionIndex === selected
                ? "wrong"
                : null
            : null;

          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => !submitted && setSelected(optionIndex)}
                disabled={submitted}
                aria-pressed={selected === optionIndex}
                className={cn(
                  "flex w-full items-center gap-3 py-2.5 text-start text-sm transition-colors",
                  !submitted && "hover:bg-well",
                  selected === optionIndex && !submitted && "bg-well text-ink",
                  submitted && !mark && "text-ink-3",
                  mark === "correct" && "text-correct",
                  mark === "wrong" && "text-pen",
                )}
              >
                <span
                  aria-hidden="true"
                  className="w-5 shrink-0 text-center font-mono text-[13px] tnum"
                >
                  {optionIndex + 1}
                </span>
                <span className="flex-1 leading-[1.6]">{option}</span>
                {mark && <PenMark kind={mark} className="h-4 w-4" />}
              </button>
            </li>
          );
        })}
      </ul>

      {submitted && explanation && (
        <div className="margin-note margin-note--tint mt-3">
          <p className="text-[13px] font-medium text-pen">
            {MODULE_PAGE_COPY.explanationLabel}
          </p>
          <p className="mt-1 font-reading text-[15px] leading-[1.75] text-ink-2">
            {explanation}
          </p>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button
          className="flex-1"
          onClick={submitted ? next : confirm}
          disabled={!submitted && selected === null}
        >
          {submitted
            ? last
              ? MODULE_PAGE_COPY.miniFinish
              : MODULE_PAGE_COPY.miniNext
            : MODULE_PAGE_COPY.miniConfirm}
        </Button>
      </div>
    </div>
  );
}
