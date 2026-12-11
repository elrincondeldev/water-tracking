import { cx } from "@gota/ui";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export const inputClass = cx(
  "h-8 rounded-md border border-line bg-surface px-2.5 text-text tabular-nums select-text",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent",
  "disabled:opacity-50",
);

export function TextField({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className={cx("flex flex-col gap-1", className)}>
      <span className="text-xs text-muted">{label}</span>
      <input className={inputClass} {...props} />
    </label>
  );
}

export function SelectField({
  label,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode }) {
  return (
    <label className={cx("flex flex-col gap-1", className)}>
      <span className="text-xs text-muted">{label}</span>
      <select className={inputClass} {...props}>
        {children}
      </select>
    </label>
  );
}
