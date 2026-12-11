import { cx } from "@gota/ui";
import type { ReactNode } from "react";

type SectionProps = {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  flush?: boolean;
  className?: string;
  children: ReactNode;
};

export function Section({ title, description, actions, flush, className, children }: SectionProps) {
  return (
    <section
      className={cx("overflow-hidden rounded-xl border border-line bg-raised shadow-xs", className)}
    >
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-4 pt-3.5 pb-1">
          <div className="min-w-0">
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={flush ? "divide-y divide-line" : "p-4"}>{children}</div>
    </section>
  );
}

type RowProps = {
  label: ReactNode;
  hint?: ReactNode;
  children?: ReactNode;
};

export function Row({ label, hint, children }: RowProps) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 px-4 py-2.5">
      <div className="min-w-0">
        <div>{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
      </div>
      {children !== undefined && (
        <div className="flex shrink-0 items-center gap-2 text-right tabular-nums">{children}</div>
      )}
    </div>
  );
}
