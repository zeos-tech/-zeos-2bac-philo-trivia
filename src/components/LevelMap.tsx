"use client";

import { getLevelCopy } from "@/i18n/curriculum-copy";
import { LEVELS } from "@/lib/curriculum";
import { useGameStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

/**
 * Every level is free and unlocked. Labels come from the shared locale copy so
 * the level map, the landing pages and the JSON-LD cannot drift apart.
 */
export function LevelMap() {
  const currentLevel = useGameStore((state) => state.currentLevel);
  const setLevel = useGameStore((state) => state.setLevel);

  return (
    <ul className="border-t border-rule">
      {LEVELS.map((level, index) => {
        const isActive = currentLevel === level.id;

        return (
          <li key={level.id}>
            <button
              type="button"
              onClick={() => setLevel(level.id)}
              aria-pressed={isActive}
              className={cn(
                "flex w-full items-baseline gap-4 border-b border-rule py-3 text-start transition-colors duration-150",
                isActive ? "text-ink" : "text-ink-2 hover:bg-well",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "w-4 shrink-0 font-mono text-[13px] tnum",
                  isActive ? "text-pen" : "text-ink-3",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{getLevelCopy("ar", level.id).title}</span>
                <span className="mt-0.5 block text-[13px] leading-[1.6] text-ink-3">
                  {getLevelCopy("ar", level.id).description}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
