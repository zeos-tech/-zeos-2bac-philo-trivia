"use client";

import { useEffect, useRef, useState } from "react";
import { GameHeader } from "@/components/game/GameHeader";
import { LevelBrowser } from "@/components/game/LevelBrowser";
import { QuizSession } from "@/components/game/QuizSession";
import { QuizResultCard } from "@/components/QuizResultCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MODULE_QUERY_PARAM, PLAY_ANCHOR } from "@/lib/routes";
import { scrollToId } from "@/lib/scroll";
import { getModuleById } from "@/lib/curriculum";
import {
  BEAT_PARAM,
  CHALLENGE_PARAM,
  SEED_PARAM,
} from "@/lib/challenge";
import { useGameStore } from "@/store/useStore";

/**
 * The quiz island: header, attempt view, result card and level browser.
 * State and quiz transitions live in the store; this component only composes.
 */
export function GameShell() {
  const attempt = useGameStore((state) => state.currentAttempt);
  const lastResult = useGameStore((state) => state.lastQuizResult);
  const points = useGameStore((state) => state.points);
  const pendingStart = useGameStore((state) => state.pendingStart);
  const startModuleQuiz = useGameStore((state) => state.startModuleQuiz);
  const startDailyChallenge = useGameStore(
    (state) => state.startDailyChallenge,
  );
  const startReview = useGameStore((state) => state.startReview);
  const startChallenge = useGameStore((state) => state.startChallenge);
  const startReviewFromResult = useGameStore(
    (state) => state.startReviewFromResult,
  );
  const clearLastResult = useGameStore((state) => state.clearLastResult);
  const confirmPendingStart = useGameStore(
    (state) => state.confirmPendingStart,
  );
  const cancelPendingStart = useGameStore((state) => state.cancelPendingStart);
  const sectionRef = useRef<HTMLElement>(null);
  const startedAt = attempt?.startedAt;
  const hadAttempt = useRef(false);
  const [unknownModule, setUnknownModule] = useState(() => {
    if (typeof window === "undefined") return false;
    const id = new URLSearchParams(window.location.search).get(
      MODULE_QUERY_PARAM,
    );
    return Boolean(id && !getModuleById(id));
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // A challenge link: /?challenge=<module>&seed=<n>&beat=<score>#play
    const challengeModule = params.get(CHALLENGE_PARAM);
    if (challengeModule) {
      if (getModuleById(challengeModule)) {
        const rawSeed = Number(params.get(SEED_PARAM));
        const rawBeat = Number(params.get(BEAT_PARAM));
        const seed =
          Number.isFinite(rawSeed) && rawSeed > 0
            ? Math.floor(rawSeed)
            : undefined;
        const beat =
          params.has(BEAT_PARAM) && Number.isFinite(rawBeat) && rawBeat >= 0
            ? Math.floor(rawBeat)
            : undefined;
        startChallenge(challengeModule, seed, beat);
      }
      const url = new URL(window.location.href);
      url.searchParams.delete(CHALLENGE_PARAM);
      url.searchParams.delete(SEED_PARAM);
      url.searchParams.delete(BEAT_PARAM);
      window.history.replaceState({}, "", url);
      return;
    }

    const moduleId = params.get(MODULE_QUERY_PARAM);
    if (!moduleId) return;

    if (!getModuleById(moduleId)) {
      const url = new URL(window.location.href);
      url.searchParams.delete(MODULE_QUERY_PARAM);
      window.history.replaceState({}, "", url);
      return;
    }

    if (!useGameStore.getState().currentAttempt) {
      startModuleQuiz(moduleId);
    }
  }, [startModuleQuiz, startChallenge]);

  useEffect(() => {
    if (startedAt) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [startedAt]);

  useEffect(() => {
    if (hadAttempt.current && !attempt && lastResult) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    hadAttempt.current = Boolean(attempt);
  }, [attempt, lastResult]);

  const handleRetry = () => {
    if (!lastResult) return;

    if (lastResult.kind === "daily") {
      startDailyChallenge();
      return;
    }
    if (lastResult.kind === "review") {
      startReview();
      return;
    }
    if (lastResult.kind === "challenge") {
      startChallenge(lastResult.moduleId, lastResult.challenge?.seed);
      return;
    }
    startModuleQuiz(lastResult.moduleId);
  };

  const handleReviewMistakes = () => {
    if (lastResult) startReviewFromResult(lastResult);
  };

  const handleChallenge = () => {
    if (lastResult) startChallenge(lastResult.moduleId);
  };

  return (
    <section
      id={PLAY_ANCHOR}
      ref={sectionRef}
      aria-label="الاختبار التفاعلي"
      className="scroll-mt-6"
    >
      {unknownModule && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-rule bg-well px-4 py-3 text-[13px] leading-[1.7] text-ink-2">
          <span>لم نجد اختباراً بهذا الرابط. اختر محوراً من القائمة أدناه.</span>
          <button
            type="button"
            onClick={() => setUnknownModule(false)}
            className="shrink-0 text-ink-3 transition-colors hover:text-ink"
          >
            إخفاء
          </button>
        </div>
      )}

      <GameHeader />

      {attempt ? (
        <QuizSession />
      ) : (
        <div className="enter space-y-8">
          {lastResult && (
            <QuizResultCard
              result={lastResult}
              totalPoints={points}
              onClose={clearLastResult}
              onRetry={handleRetry}
              onReviewMistakes={handleReviewMistakes}
              onChallenge={handleChallenge}
            />
          )}
          <LevelBrowser />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingStart)}
        title="لديك اختبار غير مكتمل"
        body={`تقدّمك في «${attempt?.moduleTitle ?? "الاختبار الحالي"}» محفوظ. بدء اختبار جديد سيلغيه.`}
        confirmLabel="ابدأ الاختبار الجديد"
        cancelLabel="تابع الاختبار الحالي"
        onConfirm={confirmPendingStart}
        onCancel={() => {
          cancelPendingStart();
          scrollToId(PLAY_ANCHOR);
        }}
      />
    </section>
  );
}
