import type { ReactNode } from "react";

/**
 * Shared frame for the legal and provenance pages. Prose only: one column,
 * one reading size, no cards.
 */
export function LegalPage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-6 pb-12 pt-10">
      <h1 className="text-[30px] sm:text-[36px]">{title}</h1>
      <p className="mt-3 text-base leading-[1.8] text-ink-2">{intro}</p>
      <p className="mt-2 text-[13px] text-ink-3">آخر تحديث: {updated}</p>

      <div className="mt-8 space-y-8 border-t border-rule pt-8">
        {children}
      </div>
    </article>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-[1.85] text-ink-2">
        {children}
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 ps-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
