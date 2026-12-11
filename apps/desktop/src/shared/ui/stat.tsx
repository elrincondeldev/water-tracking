import { cx } from "@gota/ui";
import type { ReactNode } from "react";

export function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("rounded-xl border border-line bg-raised px-4 py-3 shadow-xs", className)}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg leading-tight font-semibold tracking-tight tabular-nums">
        {value}
      </dd>
      {hint && <dd className="mt-0.5 text-xs text-muted">{hint}</dd>}
    </div>
  );
}
