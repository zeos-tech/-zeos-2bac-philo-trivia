"use client";

import { PenMark } from "@/components/ui/PenMark";
import { cn } from "@/lib/utils";

export function AnswerOptions({
  options,
  selectedOption,
  correctIndex,
  isSubmitted,
  onSelect,
}: {
  options: string[];
  selectedOption: number | null;
  correctIndex: number;
  isSubmitted: boolean;
  onSelect: (index: number) => void;
}) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {options.map((option, index) => {
        const isSelected = selectedOption === index;
        const isCorrect = index === correctIndex;
        const mark = isSubmitted ? (isCorrect ? "correct" : isSelected ? "wrong" : null) : null;

        return (
          <li key={index}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-pressed={isSelected}
              disabled={isSubmitted}
              className={cn(
                "flex w-full items-center gap-3 py-3.5 text-start text-[15px] transition-colors duration-150",
                !isSubmitted && "hover:bg-well",
                isSelected && !isSubmitted && "bg-well text-ink",
                isSubmitted && !mark && "text-ink-3",
                mark === "correct" && "text-correct",
                mark === "wrong" && "text-pen",
                isSubmitted ? "cursor-default" : "cursor-pointer",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "w-5 shrink-0 text-center font-mono text-[13px] tnum",
                  mark ? "text-current" : isSelected ? "text-pen" : "text-ink-3",
                )}
              >
                {index + 1}
              </span>
              <span className="flex-1 leading-[1.6]">{option}</span>
              {mark && (
                <PenMark kind={mark} className="h-4 w-4 shrink-0" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
