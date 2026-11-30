"use client";

import dynamic from "next/dynamic";

/**
 * The dashboard owns the store and the curriculum data, so it is loaded after
 * hydration. The server HTML keeps a reserved block, which avoids layout shift
 * and keeps the marketing copy (and its JS budget) untouched.
 */
const RetentionDashboard = dynamic(
  () =>
    import("./RetentionDashboard").then((module) => module.RetentionDashboard),
  {
    ssr: false,
    loading: () => (
      <section
        aria-busy="true"
        aria-label="جارٍ تحميل لوحة التقدم"
        className="sheet p-5"
      >
        <div className="h-4 w-28 rounded bg-well" />
        <div className="mt-4 h-3 w-40 rounded bg-well" />
        <div className="mt-6 h-9 w-full rounded-lg bg-well" />
        <div className="mt-3 h-9 w-full rounded-lg bg-well" />
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-12 rounded-lg bg-well" />
          ))}
        </div>
      </section>
    ),
  },
);

export function DashboardIsland() {
  return <RetentionDashboard />;
}
