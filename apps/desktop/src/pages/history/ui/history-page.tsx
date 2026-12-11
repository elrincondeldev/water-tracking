import type { HistoryBucket } from "@gota/contracts";
import { SegmentedControl } from "@gota/ui";
import { useState } from "react";
import { IntakeRow, useHistory } from "@/entities/intake";
import { useTodaySummary } from "@/entities/summary";
import { addDays, daysBetween, formatDay, formatMl, todayIn } from "@/shared/lib";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  IconButton,
  PageHeader,
  Section,
  Stat,
} from "@/shared/ui";
import { type HistoryView, periodFor } from "../lib/period";
import { computeStreaks } from "../lib/streaks";
import { HistoryChart } from "./history-chart";

const VIEWS = [
  { value: "days", label: "Days" },
  { value: "weeks", label: "Weeks" },
  { value: "months", label: "Months" },
] satisfies { value: HistoryView; label: string }[];

const SHORT: Record<HistoryView, Intl.DateTimeFormatOptions> = {
  days: { weekday: "short" },
  weeks: { day: "numeric", month: "numeric" },
  months: { month: "short" },
};

const LONG: Record<HistoryView, Intl.DateTimeFormatOptions> = {
  days: { weekday: "long", day: "numeric", month: "long" },
  weeks: { day: "numeric", month: "long" },
  months: { month: "long", year: "numeric" },
};

function longLabel(view: HistoryView, bucket: HistoryBucket): string {
  const label = formatDay(bucket.start, LONG[view]);
  return view === "weeks" ? `Week of ${label}` : label;
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function HistoryPage() {
  const summary = useTodaySummary();
  const timezone = summary.data?.timezone ?? "UTC";
  const today = summary.data?.date ?? todayIn(timezone);
  const [view, setView] = useState<HistoryView>("days");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string>();

  const period = periodFor(view, offset, today);
  const history = useHistory(period.from, period.to, period.granularity, view === "days");
  const year = useHistory(addDays(today, -364), today, "day", false);
  const yearDays = year.data?.buckets ?? [];
  const streaks = computeStreaks(yearDays, today);

  const periodDays = yearDays.filter((d) => d.start >= period.from && d.start <= period.to);
  const metDays = periodDays.filter((d) => d.goal_ml > 0 && d.total_ml >= d.goal_ml).length;
  const buckets = history.data?.buckets ?? [];
  const current = buckets.find((b) => b.start === selected) ?? buckets.at(-1);
  const total = buckets.reduce((sum, b) => sum + b.total_ml, 0);
  const average = Math.round(total / daysBetween(period.from, period.to));
  const dayIntakes =
    view === "days" && current
      ? (history.data?.intakes ?? []).filter(
          (i) => todayIn(timezone, new Date(i.occurred_at)) === current.start,
        )
      : [];

  const changeView = (next: HistoryView) => {
    setView(next);
    setOffset(0);
    setSelected(undefined);
  };
  const page = (delta: number) => {
    setOffset(offset + delta);
    setSelected(undefined);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="History"
        subtitle="How you've been doing, day by day."
        actions={
          <SegmentedControl label="Group by" options={VIEWS} value={view} onChange={changeView} />
        }
      />

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label="Current streak"
          value={plural(streaks.current, "day")}
          hint="goal met in a row"
        />
        <Stat label="Best streak" value={plural(streaks.best, "day")} hint="in the last year" />
        <Stat label="Daily average" value={formatMl(average)} hint="in this period" />
        <Stat
          label="Goal met"
          value={`${metDays} / ${periodDays.length}`}
          hint="days in this period"
        />
      </dl>

      <Section
        title={`${formatDay(period.from, { day: "numeric", month: "short" })} – ${formatDay(period.to, { day: "numeric", month: "short", year: "numeric" })}`}
        description={`${formatMl(total)} in total`}
        actions={
          <>
            <IconButton aria-label="Earlier" onClick={() => page(-1)}>
              <ChevronLeftIcon className="size-4" />
            </IconButton>
            <IconButton aria-label="Later" disabled={offset === 0} onClick={() => page(1)}>
              <ChevronRightIcon className="size-4" />
            </IconButton>
          </>
        }
      >
        {history.isError ? (
          <p className="py-16 text-center text-muted">Can't load history.</p>
        ) : (
          <div className="pt-6">
            <HistoryChart
              buckets={buckets}
              selected={current?.start}
              onSelect={setSelected}
              shortLabel={(b) => formatDay(b.start, SHORT[view])}
              longLabel={(b) => longLabel(view, b)}
            />
          </div>
        )}
      </Section>

      {current && (
        <Section
          flush={view === "days"}
          title={longLabel(view, current)}
          actions={
            <span className="text-muted tabular-nums">
              {formatMl(current.total_ml)} of {formatMl(current.goal_ml)}
            </span>
          }
        >
          {view !== "days" ? (
            <p className="text-muted">Switch to days to see individual drinks.</p>
          ) : dayIntakes.length === 0 ? (
            <p className="px-4 py-8 text-center text-muted">No drinks this day.</p>
          ) : (
            <ul className="divide-y divide-line">
              {dayIntakes.toReversed().map((intake) => (
                <IntakeRow key={intake.id} intake={intake} timezone={timezone} />
              ))}
            </ul>
          )}
        </Section>
      )}
    </div>
  );
}
