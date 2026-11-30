import { cn } from "@/lib/utils";

/** A thin rule that fills from the reading start, moved with transform only. */
export function Progress({
  value,
  label,
  tone = "ink",
  className,
}: {
  value: number;
  label: string;
  tone?: "ink" | "pen";
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn("h-[3px] w-full overflow-hidden rounded-full bg-rule", className)}
    >
      <div
        className={cn(
          "h-full origin-left rounded-full transition-transform duration-300 ease-out rtl:origin-right",
          tone === "pen" ? "bg-pen" : "bg-ink",
        )}
        style={{ transform: `scaleX(${clamped / 100})` }}
      />
    </div>
  );
}
