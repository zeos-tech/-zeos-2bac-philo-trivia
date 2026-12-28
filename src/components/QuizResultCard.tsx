"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { PenMark } from "@/components/ui/PenMark";
import { PromoSlot } from "@/components/site/PromoSlot";
import { getMasteryLabel } from "@/lib/scoring";
import { mistakeCountLabel } from "@/i18n/labels";
import { getModulePath } from "@/lib/curriculum";
import { challengeUrl } from "@/lib/challenge";
import { downloadScorecard, renderScorecard } from "@/lib/scorecard";
import { cn } from "@/lib/utils";
import type { QuizResult } from "@/types/quiz";

interface QuizResultCardProps {
  result: QuizResult;
  totalPoints: number;
  onClose: () => void;
  onRetry: () => void;
  onReviewMistakes: () => void;
  onChallenge: () => void;
}

/**
 * The bulletin: the mark sits where a teacher writes it, and the correction
 * follows in the margin. No trophies, no confetti.
 */
export function QuizResultCard({
  result,
  totalPoints,
  onClose,
  onRetry,
  onReviewMistakes,
  onChallenge,
}: QuizResultCardProps) {
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The bulletin replaces the quiz; move focus so it is announced, not skipped.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const mastery = getMasteryLabel(result.accuracy);
  const mistakes = result.reviewItems.filter((item) => !item.isCorrect);
  const skipped = result.reviewItems.filter(
    (item) => item.selectedAnswer === null,
  );
  const answered = result.answered;
  const unanswered = Math.max(0, result.total - answered);
  const finishedAll = answered >= result.total;
  const title = result.moduleTitle ?? "اختبار الفلسفة";

  const wrongByCategory = new Map<string, number>();
  for (const item of mistakes) {
    const key = item.category?.trim() || "عام";
    wrongByCategory.set(key, (wrongByCategory.get(key) ?? 0) + 1);
  }
  const weakest = [...wrongByCategory.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0];
  const reviewPath =
    result.kind === "module" ? getModulePath(result.moduleId) : undefined;
  const challengeLink = result.challenge
    ? challengeUrl(result.moduleId, result.challenge.seed, result.correct)
    : null;
  const challengeOutcome =
    result.challenge?.beat === undefined
      ? null
      : result.correct > result.challenge.beat
        ? "فزت"
        : result.correct === result.challenge.beat
          ? "تعادل"
          : "لم تتغلبه هذه المرة";

  const shareResult = async () => {
    const text = challengeLink
      ? `جبت ${result.correct}/${result.total} في ${title} — هل تتغلبني؟`
      : `حصلت على ${result.correct}/${result.total} في ${title} — رحلة الفيلسوف`;
    const path =
      result.kind === "module" ? getModulePath(result.moduleId) : undefined;
    const url = challengeLink ?? `${window.location.origin}${path ?? "/"}`;

    try {
      // On phones that can share files, send the scorecard image itself.
      const blob = await renderScorecard(result);
      if (blob) {
        const file = new File([blob], "zeos-philo-score.png", {
          type: "image/png",
        });
        if (
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: "رحلة الفيلسوف",
            text: `${text}\n${url}`,
            files: [file],
          });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: "رحلة الفيلسوف", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setShareState("copied");
      window.setTimeout(() => setShareState("idle"), 2000);
    } catch {
      // Sharing was cancelled or is unavailable; nothing to do.
    }
  };

  return (
    <div className="sheet enter">
      <header className="flex items-end justify-between gap-4 border-b border-rule px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-[13px] text-ink-3">{title}</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl text-ink focus:outline-none">النتيجة</h2>
        </div>
        <div className="text-end">
          <p className="font-mono text-[28px] leading-none text-ink tnum">
            {result.correct}/{result.total}
          </p>
          <p className={cn("mt-1 text-[13px]", mastery.tone)}>
            {mastery.label}
          </p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-y-4 px-5 py-4 sm:grid-cols-4">
        {[
          { label: "الدقة", value: `${result.accuracy}%` },
          { label: "نقاط الجلسة", value: `+${result.pointsEarned}` },
          { label: "مجموع النقاط", value: totalPoints.toLocaleString("en") },
          { label: "متجاوز", value: skipped.length },
        ].map((item) => (
          <div key={item.label}>
            <dd className="font-mono text-lg text-ink tnum">
              <bdi dir="ltr">{item.value}</bdi>
            </dd>
            <dt className="mt-0.5 text-[13px] text-ink-3">{item.label}</dt>
          </div>
        ))}
      </dl>

      {result.challenge?.beat !== undefined && challengeOutcome && (
        <div className="margin-note mx-5 mb-4">
          <p className="text-[13px] text-ink-3">تحدي صديق</p>
          <p className="mt-0.5 text-sm text-ink">
            صديقك أجاب صحيحاً على {result.challenge.beat} من {result.total} —{" "}
            {challengeOutcome}
          </p>
        </div>
      )}

      {weakest && result.correct < result.total && (
        <div className="margin-note mx-5 mb-4">
          <p className="text-[13px] text-ink-3">أكثر ما يحتاج مراجعة</p>
          <p className="mt-0.5 text-sm text-ink">
            {weakest[0]}{" "}
            <span className="text-[13px] text-ink-3">
              ({mistakeCountLabel(weakest[1])})
            </span>
          </p>
          {reviewPath && (
            <Link
              href={reviewPath}
              className="mt-1 inline-flex items-center gap-1 text-[13px] text-ink-3 transition-colors hover:text-ink"
            >
              راجع المحور كاملاً
              <ChevronRight
                aria-hidden="true"
                className="h-3.5 w-3.5 rtl:-scale-x-100"
              />
            </Link>
          )}
        </div>
      )}

      <div className="border-y border-rule px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm text-ink">مراجعة الإجابات</h3>
          <p className="text-[13px] text-ink-3 tnum">
            {mistakes.length} خطأ · {skipped.length} متجاوز · {unanswered} دون
            إجابة
          </p>
        </div>

        {answered === 0 ? (
          <p className="mt-3 text-[13px] text-ink-2">
            لم تُسجّل أي إجابة. أعد المحاولة.
          </p>
        ) : result.correct === result.total ? (
          <p className="margin-note mt-3 text-[13px] text-ink-2">
            أجبت على جميع الأسئلة إجابة صحيحة.
          </p>
        ) : (
          <>
            {unanswered > 0 && (
              <p className="mt-3 text-[13px] text-ink-2">
                أجبت على {answered} من {result.total}. أكمل بقية الأسئلة أو أعد
                المحاولة.
              </p>
            )}

            {finishedAll && mistakes.length === 0 && skipped.length === 0 && (
              <p className="mt-3 text-[13px] text-ink-2">
                لا توجد أخطاء لمراجعتها.
              </p>
            )}

            {result.reviewItems.length > 0 && (
              <ul className="mt-2 max-h-72 overflow-y-auto">
                {result.reviewItems.map((item, index) => (
                  <li
                    key={`${item.moduleId}-${item.questionId}-${index}`}
                    className="border-b border-rule py-3 last:border-b-0"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[13px] text-ink-3">
                        {item.category || "بدون تصنيف"}
                      </p>
                      <PenMark
                        kind={item.isCorrect ? "correct" : "wrong"}
                        className={cn(
                          "h-3.5 w-3.5",
                          item.isCorrect ? "text-correct" : "text-pen",
                        )}
                      />
                    </div>
                    <p className="mt-1 font-reading text-[15px] leading-[1.75] text-ink">
                      {item.question}
                    </p>
                    <div className="mt-1 space-y-0.5 text-[13px]">
                      {item.selectedAnswer === null ? (
                        <p className="text-ink-3">لم تختر إجابة</p>
                      ) : (
                        <p
                          className={
                            item.isCorrect ? "text-correct" : "text-pen"
                          }
                        >
                          إجابتك: {item.selectedAnswer}
                        </p>
                      )}
                      {!item.isCorrect && (
                        <p className="text-ink-2">
                          الصحيحة: {item.correctAnswer}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 px-5 py-4">
        <Button onClick={onRetry}>أعد المحاولة</Button>

        {mistakes.length > 0 ? (
          <Button variant="outline" onClick={onReviewMistakes}>
            راجع أخطاءك ({mistakes.length})
          </Button>
        ) : (
          <Button variant="outline" onClick={onClose}>
            العودة للدروس
          </Button>
        )}

        {result.kind === "module" && (
          <Button variant="outline" onClick={onChallenge}>
            تحدَّ صديقاً
          </Button>
        )}

        <button
          type="button"
          onClick={() => void downloadScorecard(result)}
          className={buttonStyles({ variant: "quiet" })}
        >
          حمّل بطاقة النتيجة
        </button>

        <button
          type="button"
          onClick={shareResult}
          className={buttonStyles({
            variant: "quiet",
            className: "ms-auto",
          })}
        >
          {shareState === "copied"
            ? "تم نسخ الرابط"
            : challengeLink
              ? "شارك التحدي"
              : "شارك نتيجتك"}
        </button>
      </div>

      <PromoSlot placement="result" />
    </div>
  );
}
