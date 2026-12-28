"use client";

import { useState } from "react";
import { EndQuizDialog } from "@/components/game/EndQuizDialog";
import { QuizCard } from "@/components/QuizCard";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { useGameStore } from "@/store/useStore";
import { timeLimitFor } from "@/lib/quiz-rules";
import { accuracyOf } from "@/lib/scoring";

export function QuizSession() {
  const attempt = useGameStore((state) => state.currentAttempt);
  const quizMode = useGameStore((state) => state.quizMode);
  const submitAnswer = useGameStore((state) => state.submitAnswer);
  const advanceOrEnd = useGameStore((state) => state.advanceOrEnd);
  const endAttempt = useGameStore((state) => state.endAttempt);
  const discardAttempt = useGameStore((state) => state.discardAttempt);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [showResume, setShowResume] = useState(() => {
    const current = useGameStore.getState().currentAttempt;
    return Boolean(
      current && (current.currentIndex > 0 || current.reviewItems.length > 0),
    );
  });

  if (!attempt) return null;

  const question = attempt.questions[attempt.currentIndex];
  const accuracy = accuracyOf(attempt.score, attempt.reviewItems.length);

  return (
    <div className="space-y-4">
      {showResume && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rule bg-well px-4 py-2 text-[13px] text-ink-2">
          <span>استُؤنف اختبارك المحفوظ</span>
          <button
            type="button"
            onClick={() => {
              discardAttempt();
              setShowResume(false);
            }}
            className="rounded-md px-1.5 text-ink transition-colors hover:text-pen"
          >
            ابدأ من جديد
          </button>
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[13px] text-ink tnum">
            سؤال {attempt.currentIndex + 1} من {attempt.total}
          </p>
          <p className="mt-0.5 text-[13px] text-ink-3">
            {attempt.moduleTitle}
            {question.category ? ` · ${question.category}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-end text-[13px] text-ink-3 tnum">
            الدقة {accuracy}% · {quizMode === "timed" ? "مؤقت" : "دراسة"}
          </p>
          <Button
            variant="quiet"
            size="sm"
            onClick={() => setConfirmEnd(true)}
          >
            إنهاء
          </Button>
        </div>
      </div>

      <Progress
        value={((attempt.currentIndex + 1) / attempt.total) * 100}
        label="تقدم الاختبار"
      />

      <QuizCard
        key={`${attempt.moduleId}-${attempt.currentIndex}`}
        question={question}
        mode={quizMode}
        onAnswer={submitAnswer}
        onNext={advanceOrEnd}
        timeLimit={timeLimitFor(attempt.total)}
        challengeSeed={attempt.challenge?.seed}
      />

      <EndQuizDialog
        open={confirmEnd}
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          endAttempt();
        }}
      />
    </div>
  );
}
