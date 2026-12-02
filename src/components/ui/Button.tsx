import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "quiet";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-action text-on-action border border-transparent hover:brightness-[1.08]",
  outline:
    "border border-rule-strong bg-sheet text-ink hover:border-ink-3 hover:bg-well",
  quiet: "border border-transparent text-ink-2 hover:bg-well hover:text-ink",
};

/** A disabled control steps down to a neutral surface, never a faded accent. */
const DISABLED: Record<Variant, string> = {
  primary: "border border-rule bg-well text-ink-3",
  outline: "border border-rule bg-well text-ink-3",
  quiet: "border border-transparent text-ink-3",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
};

/** One control radius for every button; hover changes colour, never scale. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  disabled = false,
  className,
}: {
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium",
    "transition-colors duration-150 ease-out active:scale-[0.99]",
    disabled && "cursor-not-allowed",
    disabled ? DISABLED[variant] : VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  disabled,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={buttonStyles({ variant, size, disabled, className })}
      {...props}
    />
  );
}
