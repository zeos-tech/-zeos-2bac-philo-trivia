import { MODULE_PAGE_COPY } from "@/i18n/labels";
import { GENERAL_CATEGORY } from "@/lib/curriculum";
import { getExplanation } from "@/lib/explanations";
import { PenMark } from "@/components/ui/PenMark";
import type { Question } from "@/types";

/** A worked example: the question, the marked answer and the margin note. */
export function SampleQuestionCard({
  moduleId,
  question,
  index,
}: {
  moduleId: string;
  question: Question;
  index: number;
}) {
  const explanation = getExplanation(moduleId, question.id);

  return (
    <article className="sheet p-5">
      <div className="flex items-baseline justify-between gap-3 text-[13px] text-ink-3">
        <span className="tnum">
          {MODULE_PAGE_COPY.questionOf(index)}
        </span>
        <span>{question.category || GENERAL_CATEGORY}</span>
      </div>

      <h3 className="mt-2 font-reading text-lg leading-[1.6] text-ink">
        {question.question}
      </h3>

      <ul className="mt-3 divide-y divide-rule border-y border-rule">
        {question.options.map((option, optionIndex) => {
          const isCorrect = optionIndex === question.correctAnswer;

          return (
            <li
              key={option}
              className="flex items-center gap-3 py-2.5 text-sm"
            >
              <span
                aria-hidden="true"
                className="w-5 shrink-0 text-center font-mono text-[13px] text-ink-3 tnum"
              >
                {optionIndex + 1}
              </span>
              <span
                className={isCorrect ? "flex-1 text-ink" : "flex-1 text-ink-2"}
              >
                {option}
              </span>
              {isCorrect && (
                <PenMark kind="correct" className="h-4 w-4 text-correct" />
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-[13px] text-ink-3">
        {MODULE_PAGE_COPY.correctAnswer}:{" "}
        <span className="text-correct">
          {question.options[question.correctAnswer]}
        </span>
      </p>

      {explanation && (
        <div className="margin-note mt-3">
          <p className="text-[13px] font-medium text-pen">
            {MODULE_PAGE_COPY.explanationLabel}
          </p>
          <p className="mt-1 font-reading text-[15px] leading-[1.8] text-ink-2">
            {explanation}
          </p>
        </div>
      )}
    </article>
  );
}
