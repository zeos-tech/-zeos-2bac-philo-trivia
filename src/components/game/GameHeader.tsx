"use client";

import { useScoreAnimation } from "@/hooks/use-animations";
import { dayCountLabel } from "@/i18n/labels";
import { calculateStreakMultiplier, getRankInfo } from "@/lib/scoring";
import { useGameStore } from "@/store/useStore";
import { ProjectorToggle } from "@/components/game/ProjectorToggle";

/** A quiet figures bar: one row of numbers, no pills and no glow. */
export function GameHeader() {
  const points = useGameStore((state) => state.points);
  const currentStreak = useGameStore((state) => state.currentStreak);
  const dailyStreak = useGameStore((state) => state.dailyStreak);
  const displayScore = useScoreAnimation(points);
  const multiplier = calculateStreakMultiplier(currentStreak);
  const rank = getRankInfo(points);

  return (
    <header className="mb-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-rule pb-3">
      <p className="flex items-baseline gap-2">
        <span className="text-[13px] text-ink-3">النقاط</span>
        <span className="font-mono text-base text-ink tnum">
          {displayScore}
        </span>
      </p>

      {currentStreak > 0 && (
        <p className="flex items-baseline gap-2">
          <span className="text-[13px] text-ink-3">سلسلة</span>
          <span className="font-mono text-base text-ink tnum">
            {currentStreak}
          </span>
        </p>
      )}

      {multiplier > 1 && (
        <p className="flex items-baseline gap-2">
          <span className="text-[13px] text-ink-3">مضاعف</span>
          <span className="font-mono text-base text-pen tnum">
            ×{multiplier.toFixed(1)}
          </span>
        </p>
      )}

      {dailyStreak > 0 && (
        <p className="flex items-baseline gap-2">
          <span className="text-[13px] text-ink-3">
            {dailyStreak} {dayCountLabel(dailyStreak)} على التوالي
          </span>
        </p>
      )}

      <div className="ms-auto flex items-center gap-2">
        <p className="text-[13px] text-ink-3">{rank.rank}</p>
        <ProjectorToggle />
      </div>
    </header>
  );
}
