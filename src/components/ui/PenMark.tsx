/**
 * The teacher's two marks. A tick for a right answer, a stroke for a wrong one.
 * Only ever drawn in the margin of feedback or the bulletin, never as
 * decoration.
 */
export function PenMark({
  kind,
  className,
}: {
  kind: "correct" | "wrong";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "correct" ? (
        <path d="M3.5 11.5c1.6 1.4 2.7 3 3.8 5 1.7-4.8 4.6-8.6 8.7-11.5" />
      ) : (
        <path d="M4.5 3.5c3.2 3.5 6 6.8 9 12M15.5 3.8c-2.6 4-5.4 7.6-9 11.5" />
      )}
    </svg>
  );
}
