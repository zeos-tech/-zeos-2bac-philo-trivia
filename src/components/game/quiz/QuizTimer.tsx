"use client";

import { Progress } from "@/components/ui/Progress";

export function QuizTimer({
  timed,
  timeLeft,
  timeLimit,
}: {
  timed: boolean;
  timeLeft: number;
  timeLimit: number;
}) {
  if (!timed) {
    return (
      <p className="text-[13px] text-ink-3">
        وضع الدراسة: بدون مؤقت وبدون مكافأة سرعة
      </p>
    );
  }

  const percent = Math.min(100, Math.round((timeLeft / timeLimit) * 100));
  const urgent = timeLeft <= 5;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] text-ink-3">الوقت المتبقي</span>
        <span
          className={
            urgent
              ? "text-sm text-pen tnum"
              : "text-sm text-ink-2 tnum"
          }
        >
          {timeLeft}
          <span className="ms-1 font-sans text-[13px]">ث</span>
        </span>
      </div>
      <Progress
        className="mt-2"
        value={percent}
        tone={urgent ? "pen" : "ink"}
        label="الوقت المتبقي"
      />
    </div>
  );
}
