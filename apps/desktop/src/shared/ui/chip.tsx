import { cx } from "@gota/ui";
import type { ButtonHTMLAttributes } from "react";

export function Chip({
  pressed,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        "inline-flex h-7 items-center gap-1 rounded-full border px-3 text-xs font-medium whitespace-nowrap tabular-nums transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        "disabled:pointer-events-none disabled:opacity-50",
        pressed
          ? "border-accent bg-accent-soft text-accent-strong"
          : "border-line bg-raised text-text hover:bg-sunken",
        className,
      )}
      {...props}
    />
  );
}
