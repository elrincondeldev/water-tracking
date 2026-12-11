import { cx } from "@gota/ui";

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const percent = Math.min(Math.max(value, 0), 1) * 100;
  return (
    <div className={cx("h-1.5 overflow-hidden rounded-full bg-sunken", className)} aria-hidden>
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
