"use client";

import { buttonStyles } from "@/components/ui/Button";
import { PLAY_ANCHOR } from "@/lib/routes";
import { scrollToId } from "@/lib/scroll";
import { recommendedModule } from "@/lib/recommendation";
import { useGameStore } from "@/store/useStore";

/**
 * The hero's primary action, kept honest: it starts a quiz instead of scrolling
 * to a browser of levels. An unfinished attempt is resumed, never discarded.
 *
 * It is an anchor, not a button, so it still works before hydration and without
 * JavaScript: the fallback is the jump to the app section.
 */
export function StartQuizButton({ label }: { label: string }) {
  const currentAttempt = useGameStore((state) => state.currentAttempt);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const completedModules = useGameStore((state) => state.completedModules);
  const startModuleQuiz = useGameStore((state) => state.startModuleQuiz);

  return (
    <a
      href={`#${PLAY_ANCHOR}`}
      className={buttonStyles({ size: "lg" })}
      onClick={(event) => {
        event.preventDefault();
        if (currentAttempt) {
          scrollToId(PLAY_ANCHOR);
          return;
        }
        // The quiz scrolls itself into view once the attempt exists, so the
        // target is measured after the marketing sections are hidden.
        startModuleQuiz(recommendedModule(currentLevel, completedModules).id);
      }}
    >
      {label}
    </a>
  );
}
