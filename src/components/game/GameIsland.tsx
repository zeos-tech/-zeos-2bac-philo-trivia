"use client";

import dynamic from "next/dynamic";

/**
 * The quiz is below the fold and only matters after interaction, so it is
 * loaded as a separate chunk after hydration. The static marketing content
 * (hero, curriculum, FAQ) stays in the initial HTML and paints first.
 */
const GameShell = dynamic(
  () => import("./GameShell").then((module) => module.GameShell),
  {
    ssr: false,
    loading: () => (
      <section
        id="play"
        aria-busy="true"
        aria-label="جارٍ تحميل الاختبار"
        className="sheet p-6"
      >
        <div className="h-4 w-32 rounded bg-well" />
        <div className="mt-6 h-3 w-16 rounded bg-well" />
        <div className="mt-4 h-6 w-3/4 rounded bg-well" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-12 rounded-lg bg-well" />
          ))}
        </div>
      </section>
    ),
  },
);

export function GameIsland() {
  return <GameShell />;
}
