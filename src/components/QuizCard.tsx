"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn, shuffleArray } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { QuizTimer } from "@/components/game/quiz/QuizTimer";
import { AnswerOptions } from "@/components/game/quiz/AnswerOptions";
import { ConceptFeedback } from "@/components/game/quiz/ConceptFeedback";
import type { QuizMode, QuizQuestion, QuizReviewItem } from "@/types/quiz";
import type { AnswerScoreBreakdown } from "@/lib/scoring";
import { NEXT_DELAY_MS, TIME_BONUS_SECONDS } from "@/lib/quiz-rules";

interface QuizCardProps {
  question: QuizQuestion;
  mode: QuizMode;
  onAnswer: (
    answer: QuizReviewItem,
    timeTaken?: number,
  ) => AnswerScoreBreakdown | null;
  onNext: () => void;
  timeLimit: number;
}

/**
 * Rendered with `key={questionIndex}` by the parent, so every question gets a
 * fresh component. That keeps per-question state local instead of resetting it
 * in an effect.
 */
export function QuizCard({
  question,
  mode,
  onAnswer,
  onNext,
  timeLimit,
}: QuizCardProps) {
  const timed = mode === "timed";

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  const questionStartRef = useRef(0);
  const deadlineRef = useRef(0);
  const answeredRef = useRef(false);
  const nextTimeoutRef = useRef<number | null>(null);

  const shuffled = useMemo(
    () =>
      shuffleArray(
        question.options.map((text, index) => ({ text, index })),
      ),
    [question],
  );
  const shuffledOptions = useMemo(
    () => shuffled.map((option) => option.text),
    [shuffled],
  );
  const shuffledCorrectIndex = useMemo(
    () => shuffled.findIndex((option) => option.index === question.correctAnswer),
    [shuffled, question.correctAnswer],
  );

  // Refs are initialised in an effect: Date.now() is impure and must not run
  // during render (the component remounts per question via `key`).
  useEffect(() => {
    if (!timed) return;
    questionStartRef.current = Date.now();
    deadlineRef.current = Date.now() + timeLimit * 1000;
  }, [timed, timeLimit]);

  const buildReviewItem = useCallback(
    (selectedIndex: number | null, isCorrect: boolean): QuizReviewItem => ({
      moduleId: question.moduleId,
      questionId: question.id,
      question: question.question,
      category: question.category,
      selectedAnswer:
        selectedIndex === null ? null : shuffledOptions[selectedIndex],
      correctAnswer: shuffledOptions[shuffledCorrectIndex],
      isCorrect,
    }),
    [question, shuffledCorrectIndex, shuffledOptions],
  );

  const scheduleNext = useCallback(() => {
    if (nextTimeoutRef.current) window.clearTimeout(nextTimeoutRef.current);
    nextTimeoutRef.current = window.setTimeout(() => onNext(), NEXT_DELAY_MS);
  }, [onNext]);

  useEffect(
    () => () => {
      if (nextTimeoutRef.current) window.clearTimeout(nextTimeoutRef.current);
    },
    [],
  );

  // Countdown. The timeout handling lives in the interval callback (an
  // external event), not in the effect body.
  useEffect(() => {
    if (!timed || isSubmitted) return;

    let timerId = 0;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );
      setTimeLeft(remaining);

      if (remaining > 0 || answeredRef.current) return;
      window.clearInterval(timerId);
      answeredRef.current = true;
      onAnswer(buildReviewItem(selectedOption, false));
      setTimedOut(true);
      setIsSubmitted(true);
    };

    timerId = window.setInterval(tick, 250);
    return () => window.clearInterval(timerId);
  }, [
    timed,
    isSubmitted,
    selectedOption,
    onAnswer,
    timeLimit,
    buildReviewItem,
  ]);

  const handleSelect = useCallback(
    (index: number) => {
      if (isSubmitted) return;
      setSelectedOption(index);
    },
    [isSubmitted],
  );

  const handleSubmit = useCallback(() => {
    if (isSubmitted) {
      if (selectedOption !== shuffledCorrectIndex) onNext();
      return;
    }
    if (selectedOption === null) return;

    answeredRef.current = true;
    const timeTaken = timed
      ? (Date.now() - questionStartRef.current) / 1000
      : undefined;
    const isCorrect = selectedOption === shuffledCorrectIndex;
    const breakdown = onAnswer(
      buildReviewItem(selectedOption, isCorrect),
      timeTaken,
    );

    if (isCorrect) {
      setEarnedPoints(breakdown?.totalPoints ?? 0);
      if (timed) {
        deadlineRef.current += TIME_BONUS_SECONDS * 1000;
      }
    } else {
      setEarnedPoints(0);
    }

    setTimedOut(false);
    setIsSubmitted(true);
    // Correct answers flow on; a mistake stays on screen so the concept note
    // and the correct answer can actually be read.
    if (isCorrect) scheduleNext();
  }, [
    isSubmitted,
    selectedOption,
    shuffledCorrectIndex,
    timed,
    onAnswer,
    buildReviewItem,
    scheduleNext,
    onNext,
  ]);

  const handleSkip = () => {
    if (isSubmitted || answeredRef.current) return;

    answeredRef.current = true;
    const timeTaken = timed
      ? (Date.now() - questionStartRef.current) / 1000
      : undefined;
    onAnswer(buildReviewItem(null, false), timeTaken);
    setIsSubmitted(true);
    setTimedOut(false);
  };

  // Keyboard shortcuts: 1-4 selects, Enter confirms. Refs keep the listener
  // from re-subscribing on every render.
  const actionRef = useRef({ select: handleSelect, submit: handleSubmit });

  useEffect(() => {
    actionRef.current = { select: handleSelect, submit: handleSubmit };
  }, [handleSelect, handleSubmit]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isSubmitted) return;

      if (event.key >= "1" && event.key <= "4") {
        const index = Number(event.key) - 1;
        if (index < shuffledOptions.length) actionRef.current.select(index);
        return;
      }

      if (event.key === "Enter") {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === "BUTTON" || target.tagName === "A")) {
          return;
        }
        actionRef.current.submit();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSubmitted, shuffledOptions.length]);

  const isCorrectAnswer = selectedOption === shuffledCorrectIndex;
  const showNext = isSubmitted && !isCorrectAnswer;

  return (
    <div className="sheet p-5 sm:p-6">
      <QuizTimer timed={timed} timeLeft={timeLeft} timeLimit={timeLimit} />

      <h3 className="mt-4 font-reading text-[21px] leading-[1.65] text-ink sm:text-[23px]">
        {question.question}
      </h3>

      <div className="mt-5">
        <AnswerOptions
          options={shuffledOptions}
          selectedOption={selectedOption}
          correctIndex={shuffledCorrectIndex}
          isSubmitted={isSubmitted}
          onSelect={handleSelect}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {isSubmitted
          ? isCorrectAnswer
            ? "إجابة صحيحة"
            : `إجابة خاطئة. الإجابة الصحيحة هي: ${shuffledOptions[shuffledCorrectIndex]}`
          : ""}
      </p>

      {showNext && (
        <ConceptFeedback
          moduleId={question.moduleId}
          questionId={question.id}
          category={question.category}
        />
      )}

      <div className="mt-6 flex items-center gap-2">
        <Button
          className="flex-1"
          onClick={showNext ? () => onNext() : handleSubmit}
          disabled={!showNext && (selectedOption === null || isSubmitted)}
        >
          {showNext ? "التالي" : isSubmitted ? "النتيجة" : "تأكيد الإجابة"}
        </Button>

        {!isSubmitted && (
          <Button variant="quiet" onClick={handleSkip}>
            تخطي
          </Button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="hidden items-center gap-1.5 text-[13px] text-ink-3 sm:flex">
          <span className="keycap">1</span>
          <span className="keycap">2</span>
          <span className="keycap">3</span>
          <span className="keycap">4</span>
          للاختيار
          <span className="keycap ms-1">Enter</span>
          للتأكيد
        </p>

        {isSubmitted && earnedPoints > 0 && (
          <p className="font-mono text-[13px] text-correct tnum">
            +{earnedPoints}
          </p>
        )}

        {timedOut && (
          <p className={cn("text-[13px] text-pen")}>انتهى الوقت</p>
        )}
      </div>
    </div>
  );
}
