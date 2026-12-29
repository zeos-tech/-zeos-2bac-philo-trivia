"use client";

import { ArrowLeft, CalendarDays, ListChecks, Target } from "lucide-react";
import { DAILY_SIZE, localDateKey } from "@/lib/daily";
import { TOTAL_MODULES, TOTAL_QUESTIONS } from "@/lib/curriculum";
import { questionCountLabel, dayCountLabel } from "@/i18n/labels";
import { accuracyOf } from "@/lib/scoring";
import { recommendedModule } from "@/lib/recommendation";
import { scrollToId } from "@/lib/scroll";
import { DASHBOARD_ANCHOR, PLAY_ANCHOR } from "@/lib/routes";
import { useGameStore } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { InstallPrompt } from "@/components/InstallPrompt";
import { PromoSlot } from "@/components/site/PromoSlot";

/**
 * The return-visit surface. In the worksheet it is the rail: streak, today's
 * challenge, the mistake bank, the unfinished attempt and your figures.
 */
export function RetentionDashboard() {
  const currentLevel = useGameStore((state) => state.currentLevel);
  const currentAttempt = useGameStore((state) => state.currentAttempt);
  const dailyResult = useGameStore((state) => state.dailyResult);
  const dailyStreak = useGameStore((state) => state.dailyStreak);
  const mistakes = useGameStore((state) => state.mistakes);
  const completedModules = useGameStore((state) => state.completedModules);
  const totalAnswered = useGameStore((state) => state.totalAnswered);
  const totalCorrect = useGameStore((state) => state.totalCorrect);
  const bestStreak = useGameStore((state) => state.bestStreak);
  const quizMode = useGameStore((state) => state.quizMode);
  const onboardingDismissed = useGameStore(
    (state) => state.onboardingDismissed,
  );
  const startDailyChallenge = useGameStore(
    (state) => state.startDailyChallenge,
  );
  const startReview = useGameStore((state) => state.startReview);
  const startModuleQuiz = useGameStore((state) => state.startModuleQuiz);
  const setQuizMode = useGameStore((state) => state.setQuizMode);
  const dismissOnboarding = useGameStore((state) => state.dismissOnboarding);

  const today = localDateKey();
  const dailyDone = dailyResult?.date === today;
  const mistakeCount = Object.keys(mistakes).length;
  const accuracy = accuracyOf(totalCorrect, totalAnswered);
  const isReturning =
    dailyStreak > 0 || totalAnswered > 0 || completedModules.length > 0;
  const showIntro = !isReturning && !onboardingDismissed;
  const recommended = recommendedModule(currentLevel, completedModules);
  const todayLabel = new Intl.DateTimeFormat("ar-MA", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <section
      id={DASHBOARD_ANCHOR}
      aria-label="لوحة التقدم"
      className="sheet scroll-mt-6"
    >
      <InstallPrompt />
      <header className="flex items-baseline justify-between gap-3 px-5 pb-3 pt-4">
        <h2 className="font-sans text-[15px] font-medium text-ink">
          لوحة التقدم
        </h2>
        <p className="text-[13px] text-ink-3">{todayLabel}</p>
      </header>

      <div className="flex gap-1 border-y border-rule px-5 py-2">
        {(
          [
            { id: "timed", label: "مؤقت" },
            { id: "study", label: "دراسة" },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setQuizMode(option.id)}
            aria-pressed={quizMode === option.id}
            className={cn(
              "h-7 rounded-md px-3 text-[13px] transition-colors duration-150",
              quizMode === option.id
                ? "bg-well text-ink"
                : "text-ink-3 hover:text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
        <p className="ms-auto self-center text-[13px] text-ink-3">
          {dailyStreak > 0
            ? `${dailyStreak} ${dayCountLabel(dailyStreak)} على التوالي`
            : "لا سلسلة بعد"}
        </p>
      </div>

      <div className="divide-y divide-rule">
        {showIntro && (
          <div className="px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-sm text-ink">كيف تستعمل التطبيق</h3>
              <button
                type="button"
                onClick={() => dismissOnboarding()}
                className="-me-1 rounded-md px-1.5 text-[13px] text-ink-3 transition-colors hover:text-ink"
              >
                إخفاء
              </button>
            </div>
            <ol className="mt-2 space-y-1 text-[13px] leading-[1.7] text-ink-2">
              <li>ابدأ بتحدي اليوم أو بالمحور المقترح.</li>
              <li>كل خطأ يُحفظ في بنك الأخطاء.</li>
              <li>راجع أخطاءك لاحقاً وحافظ على سلسلتك.</li>
            </ol>
          </div>
        )}

        <div className="px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm text-ink">
            <CalendarDays
              aria-hidden="true"
              className="h-4 w-4 text-ink-3"
              strokeWidth={1.5}
            />
            تحدي اليوم
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-2">
            {dailyDone
              ? `أكملت تحدي اليوم: ${dailyResult.correct} من ${dailyResult.total}`
              : `${DAILY_SIZE} أسئلة من كل المستويات، نفس التحدي لكل التلاميذ اليوم`}
          </p>
          <Button
            size="sm"
            className="mt-3 w-full"
            onClick={() => startDailyChallenge()}
          >
            {dailyDone ? "أعد التحدي" : "ابدأ التحدي"}
          </Button>
        </div>

        <div className="px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm text-ink">
            <ListChecks
              aria-hidden="true"
              className="h-4 w-4 text-ink-3"
              strokeWidth={1.5}
            />
            بنك الأخطاء
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-2">
            {mistakeCount > 0
              ? `${mistakeCount} سؤال محفوظ، يخرج منها ما تجيب عنه صحيحاً`
              : "لا أخطاء محفوظة. كل خطأ في أي اختبار يُضاف هنا"}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => startReview()}
            disabled={mistakeCount === 0}
          >
            {mistakeCount > 0
              ? `راجع ${Math.min(mistakeCount, 20)} سؤالاً`
              : "لا أخطاء بعد"}
          </Button>
        </div>

        <div className="px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm text-ink">
            <Target
              aria-hidden="true"
              className="h-4 w-4 text-ink-3"
              strokeWidth={1.5}
            />
            {currentAttempt ? "اختبار غير مكتمل" : "التالي المقترح"}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-2">
            {currentAttempt
              ? `${currentAttempt.moduleTitle}، السؤال ${currentAttempt.currentIndex + 1} من ${currentAttempt.total}`
              : `${recommended.title}، ${questionCountLabel("ar", recommended.quiz?.length ?? 0)}`}
          </p>
          {currentAttempt ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() => scrollToId(PLAY_ANCHOR)}
            >
              متابعة الاختبار
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() => startModuleQuiz(recommended.id)}
            >
              ابدأ الآن
            </Button>
          )}
        </div>

        <div className="px-5 py-4">
          <dl className="grid grid-cols-2 gap-y-4">
            {[
              { label: "الدقة", value: `${accuracy}%` },
              { label: "الأجوبة", value: totalAnswered },
              { label: "المحاور", value: completedModules.length },
              { label: "أعلى سلسلة", value: bestStreak },
            ].map((item) => (
              <div key={item.label}>
                <dd className="font-mono text-lg text-ink tnum">
                  {item.value}
                </dd>
                <dt className="mt-0.5 text-[13px] text-ink-3">
                  {item.label}
                </dt>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] leading-[1.7] text-ink-3">
            {TOTAL_QUESTIONS} سؤالاً في {TOTAL_MODULES} محاور، تُحفظ أرقامك على
            جهازك فقط
          </p>
        </div>
      </div>

      <PromoSlot placement="mistakes" />
    </section>
  );
}
