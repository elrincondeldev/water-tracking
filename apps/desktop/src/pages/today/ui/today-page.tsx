import { cx, WaterDrop } from "@gota/ui";
import { Link } from "react-router";
import { IntakeRow, isDrink, useHistory, usePendingIntakes } from "@/entities/intake";
import { useSettings } from "@/entities/preference";
import { useTodaySummary } from "@/entities/summary";
import { QuickAdd } from "@/features/add-intake";
import { EditIntakeActions } from "@/features/edit-intake";
import { formatAgo, formatDay, formatGrams, formatMl, useNow } from "@/shared/lib";
import { ChevronRightIcon, PageHeader, ProgressBar, Section, Stat } from "@/shared/ui";
import { type Pace, paceFor } from "../lib/pace";

function PaceBadge({ pace }: { pace: Pace }) {
  const label =
    pace.kind === "met"
      ? "Goal met"
      : pace.kind === "behind"
        ? `${formatMl(pace.behind_ml)} behind pace`
        : pace.kind === "resting"
          ? "Quiet hours"
          : "On track";
  return (
    <span
      className={cx(
        "rounded-full px-2.5 py-1 text-xs font-medium",
        pace.kind === "behind" ? "bg-sunken text-text" : "bg-accent-soft text-accent-strong",
      )}
    >
      {label}
    </span>
  );
}

export function TodayPage() {
  const summary = useTodaySummary();
  const settings = useSettings();
  const now = useNow();
  const today = useHistory(summary.data?.date, summary.data?.date);
  const pending = usePendingIntakes(summary.data?.date);

  if (!summary.data) {
    return (
      <p className="py-24 text-center text-muted">
        {summary.isError ? "Can't reach the Water Tracking server." : "Loading…"}
      </p>
    );
  }

  const { data } = summary;
  const intakes = (today.data?.intakes ?? []).toReversed();
  const drinks = intakes.filter(isDrink).length;
  const remaining_ml = Math.max(data.goal_ml - data.total_ml, 0);
  const percent = Math.round(data.progress * 100);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Today"
        subtitle={formatDay(data.date, { weekday: "long", day: "numeric", month: "long" })}
        actions={settings.data && <PaceBadge pace={paceFor(data, settings.data, now)} />}
      />

      <Section>
        <div className="flex items-center gap-8 px-2 py-2">
          <div
            className="h-44 w-36 shrink-0"
            role="img"
            aria-label={`${formatMl(data.total_ml)} of ${formatMl(data.goal_ml)}, ${percent}% of today's goal`}
          >
            <WaterDrop progress={data.progress} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div>
              <p className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
                {formatMl(data.total_ml)}
              </p>
              <p className="mt-2 text-muted">
                of {formatMl(data.goal_ml)} ·{" "}
                <span className="font-medium text-accent-strong tabular-nums">{percent}%</span>
              </p>
            </div>
            <ProgressBar value={data.progress} className="max-w-sm" />
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">Log a drink without the coaster</span>
              <QuickAdd presets_ml={[150, 250, 330, 500]} />
            </div>
          </div>
        </div>
      </Section>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label="To go"
          value={remaining_ml > 0 ? formatMl(remaining_ml) : "Done"}
          hint={remaining_ml > 0 ? "until today's goal" : "Nice work"}
        />
        <Stat
          label="Last drink"
          value={data.last_intake_at ? formatAgo(data.last_intake_at, now) : "—"}
        />
        <Stat label="Drinks" value={drinks} hint={drinks === 1 ? "drink today" : "drinks today"} />
        <Stat
          label="On the coaster"
          value={data.bottle_weight_g === null ? "Empty" : formatGrams(data.bottle_weight_g)}
        />
      </dl>

      {pending.length > 0 && (
        <Link
          to="/activity"
          className="flex items-center justify-between rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-accent-strong transition-colors hover:border-accent/60"
        >
          <span>
            <span className="font-medium">
              {pending.length === 1
                ? "1 large drop needs review"
                : `${pending.length} large drops need review`}
            </span>
            <span className="ml-2 text-xs">It only counts once you confirm it.</span>
          </span>
          <ChevronRightIcon className="size-4" />
        </Link>
      )}

      <Section flush title="Today's drinks">
        {intakes.length === 0 ? (
          <p className="px-4 py-8 text-center text-muted">
            No drinks yet. Lift the bottle, take a sip, put it back.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {intakes.map((intake) => (
              <IntakeRow
                key={intake.id}
                intake={intake}
                timezone={data.timezone}
                actions={
                  intake.kind === "refill" || intake.status === "pending" ? undefined : (
                    <EditIntakeActions intake={intake} />
                  )
                }
              />
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
