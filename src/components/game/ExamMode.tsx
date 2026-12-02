"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/useStore";

/**
 * Focus mode. While a quiz or its result is open, the marketing page and the
 * progress rail step aside so the sheet is the only thing on screen. Rendered
 * inside the worksheet, so it never hides a page that has no quiz on it.
 */
export function ExamMode() {
  const active = useGameStore(
    (state) => Boolean(state.currentAttempt || state.lastQuizResult),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (active) root.dataset.exam = "on";
    else delete root.dataset.exam;

    return () => {
      delete root.dataset.exam;
    };
  }, [active]);

  return null;
}
