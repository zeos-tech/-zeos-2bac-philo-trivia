"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { shuffleArray } from "@/lib/utils";
import { optionSeed, seededShuffle } from "@/lib/challenge";
import { Button } from "@/components/ui/Button";
import { QuizTimer } from "@/components/game/quiz/QuizTimer";
import { AnswerOptions } from "@/components/game/quiz/AnswerOptions";
import { ConceptFeedback } from "@/components/game/quiz/ConceptFeedback";
import type { QuizMode, QuizQuestion, QuizReviewItem } from "@/types/quiz";
import type { AnswerScoreBreakdown } from "@/lib/scoring";
import { TIME_BONUS_SECONDS } from "@/lib/quiz-rules";

interface QuizCardProps {
  question: QuizQuestion;
  mode: QuizMode;
  onAnswer: (
    answer: QuizReviewItem,
    timeTaken?: number,
  ) => AnswerScoreBreakdown | null;
  onNext: () => void;
  timeLimit: number;
  /** When set, option order is derived from the seed so both players see the same. */
  challengeSeed?: number;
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
  challengeSeed,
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
  const questionRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const shuffled = useMemo(() => {
    const options = question.options.map((text, index) => ({ text, index }));
    return challengeSeed !== undefined
      ? seededShuffle(options, optionSeed(challengeSeed, question.id))
      : shuffleArray(options);
  }, [question, challengeSeed]);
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

  // Screen readers start each question at the question itself.
  useEffect(() => {
    questionRef.current?.focus({ preventScroll: true });
  }, []);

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
      onNext();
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

    setEarnedPoints(isCorrect ? (breakdown?.totalPoints ?? 0) : 0);
    if (isCorrect && timed) {
      deadlineRef.current += TIME_BONUS_SECONDS * 1000;
    }

    setTimedOut(false);
    setIsSubmitted(true);
  }, [
    isSubmitted,
    selectedOption,
    shuffledCorrectIndex,
    timed,
    onAnswer,
    buildReviewItem,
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

  // Once answered, the correction is on screen and the next action takes focus,
  // so Enter continues and a keyboard user never has to hunt for the button.
  useEffect(() => {
    if (isSubmitted) nextRef.current?.focus({ preventScroll: true });
  }, [isSubmitted]);

  // Keyboard shortcuts: 1-4 selects, Enter confirms, Enter again continues.
  const actionRef = useRef({ select: handleSelect, submit: handleSubmit });

  useEffect(() => {
    actionRef.current = { select: handleSelect, submit: handleSubmit };
  }, [handleSelect, handleSubmit]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (isSubmitted) {
        if (event.key === "Enter") {
          event.preventDefault();
          onNext();
        }
        return;
      }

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
  }, [isSubmitted, shuffledOptions.length, onNext]);

  const isCorrectAnswer = selectedOption === shuffledCorrectIndex;

  return (
    <div className="sheet overflow-visible p-5 sm:p-6">
      <QuizTimer timed={timed} timeLeft={timeLeft} timeLimit={timeLimit} />

      <h3
        ref={questionRef}
        tabIndex={-1}
        className="mt-4 font-reading text-[21px] leading-[1.65] text-ink focus:outline-none sm:text-[23px]"
      >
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

      {isSubmitted && (
        <ConceptFeedback
          moduleId={question.moduleId}
          questionId={question.id}
          category={question.category}
        />
      )}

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

        {timedOut && <p className="text-[13px] text-pen">انتهى الوقت</p>}
      </div>

      {/*
       * The action stays reachable while a correction is longer than the
       * screen. It is part of the sheet, so it scrolls away with the card.
       */}
      <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-5 rounded-b-2xl border-t border-rule bg-sheet px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
        <div className="flex items-center gap-2">
          <Button
            ref={nextRef}
            className="flex-1"
            onClick={handleSubmit}
            disabled={!isSubmitted && selectedOption === null}
          >
            {isSubmitted ? "التالي" : "تأكيد الإجابة"}
          </Button>

          {!isSubmitted && (
            <Button variant="quiet" onClick={handleSkip}>
              تخطي
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
