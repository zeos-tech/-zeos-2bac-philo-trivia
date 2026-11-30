"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tweens a figure when it changes. The first render uses the real value, so
 * loading the page does not animate a count-up from zero.
 */
export function useScoreAnimation(targetScore: number, duration = 500) {
  const [displayScore, setDisplayScore] = useState(targetScore);
  const displayScoreRef = useRef(targetScore);

  useEffect(() => {
    displayScoreRef.current = displayScore;
  }, [displayScore]);

  useEffect(() => {
    const startScore = displayScoreRef.current;
    if (startScore === targetScore) return;

    let startTime: number | null = null;
    let frameId = 0;

    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(
        Math.round(startScore + (targetScore - startScore) * eased),
      );

      if (progress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [targetScore, duration]);

  return displayScore;
}
