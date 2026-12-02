"use client";

import { useState } from "react";
import { LevelMap } from "@/components/LevelMap";
import { PhilosopherProfile } from "@/components/PhilosopherProfile";
import { Button } from "@/components/ui/Button";
import { getLevelCopy } from "@/i18n/curriculum-copy";
import { ALL_MODULES, MODULES_BY_LEVEL } from "@/lib/curriculum";
import { useGameStore } from "@/store/useStore";
import type { Philosopher } from "@/types";

export function LevelBrowser() {
  const currentLevel = useGameStore((state) => state.currentLevel);
  const completedModules = useGameStore((state) => state.completedModules);
  const startModuleQuiz = useGameStore((state) => state.startModuleQuiz);
  const [viewingPhilosopher, setViewingPhilosopher] =
    useState<Philosopher | null>(null);

  const levelCopy = getLevelCopy("ar", currentLevel);
  const modules = MODULES_BY_LEVEL[currentLevel];
  const unlocked = ALL_MODULES.filter(
    (module) => module.philosopher && completedModules.includes(module.id),
  );

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 text-lg text-ink">خريطة التعلم</h2>
        <LevelMap />
      </section>

      <section>
        <h2 className="mb-3 text-lg text-ink">دروس {levelCopy.title}</h2>

        <ul className="border-t border-rule">
          {modules.map((module) => {
            const count = module.quiz?.length ?? 0;
            const done = completedModules.includes(module.id);

            return (
              <li
                key={module.id}
                className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-rule py-4 transition-colors hover:bg-well"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-base text-ink">{module.title}</h3>
                  <p className="mt-1 text-[13px] leading-[1.75] text-ink-2">
                    {module.description}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {done && (
                    <span className="text-[13px] text-correct">مكتمل</span>
                  )}
                  <span className="font-mono text-[13px] text-ink-3 tnum">
                    {count}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startModuleQuiz(module.id)}
                    disabled={count === 0}
                  >
                    ابدأ
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {unlocked.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg text-ink">الفلاسفة المكتشفون</h2>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {unlocked.map((module) => {
              const philosopher = module.philosopher!;

              return (
                <li key={philosopher.id}>
                  <button
                    type="button"
                    onClick={() => setViewingPhilosopher(philosopher)}
                    className="flex w-full items-center gap-3 border-t border-rule py-3 text-start transition-colors hover:text-pen"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-rule font-reading text-base text-ink-2"
                    >
                      {philosopher.name[0]}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-ink">
                        {philosopher.name}
                      </span>
                      <span className="block text-[13px] text-ink-3">
                        {philosopher.era}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {viewingPhilosopher && (
        <PhilosopherProfile
          philosopher={viewingPhilosopher}
          onClose={() => setViewingPhilosopher(null)}
        />
      )}
    </div>
  );
}
