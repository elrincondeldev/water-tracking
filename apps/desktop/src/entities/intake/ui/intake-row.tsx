import type { Intake, IntakeKind } from "@gota/contracts";
import { cx } from "@gota/ui";
import type { ReactNode } from "react";
import { formatMl, formatTime } from "@/shared/lib";
import { DropIcon, PlusIcon } from "@/shared/ui";

const LABELS: Record<IntakeKind, string> = {
  sip: "Sip",
  manual: "Added by hand",
  refill: "Refill",
  unclassified: "Large drop",
};

export function IntakeRow({
  intake,
  timezone,
  actions,
  showActions = false,
}: {
  intake: Intake;
  timezone: string;
  actions?: ReactNode;
  showActions?: boolean;
}) {
  const refill = intake.kind === "refill";
  const discarded = intake.status === "discarded";
  const Icon = refill ? PlusIcon : DropIcon;
  return (
    <li className="group flex min-h-11 items-center gap-3 px-4 py-2">
      <time className="w-11 shrink-0 text-xs text-muted tabular-nums" dateTime={intake.occurred_at}>
        {formatTime(intake.occurred_at, timezone)}
      </time>
      <span
        className={cx(
          "flex size-6 shrink-0 items-center justify-center rounded-full",
          refill || discarded ? "bg-sunken text-muted" : "bg-accent-soft text-accent-strong",
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <span className={cx("min-w-0 flex-1 truncate", (refill || discarded) && "text-muted")}>
        {LABELS[intake.kind]}
        {intake.status === "pending" && (
          <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-strong">
            Needs review
          </span>
        )}
        {discarded && <span className="ml-2 text-xs">· discarded</span>}
      </span>
      {actions && (
        <span
          className={cx(
            "flex items-center gap-1 transition-opacity",
            !showActions &&
              "opacity-0 group-hover:opacity-100 focus-within:opacity-100 has-[form]:opacity-100",
          )}
        >
          {actions}
        </span>
      )}
      <span
        className={cx(
          "w-16 shrink-0 text-right whitespace-nowrap tabular-nums",
          refill || discarded ? "text-muted" : "font-medium",
          discarded && "line-through",
        )}
      >
        {refill ? "+" : ""}
        {formatMl(intake.volume_ml)}
      </span>
    </li>
  );
}
