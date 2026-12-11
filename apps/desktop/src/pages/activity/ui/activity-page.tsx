import type { Intake } from "@gota/contracts";
import { Button } from "@gota/ui";
import { useState } from "react";
import { IntakeRow, isDrink, useHistory, usePendingIntakes } from "@/entities/intake";
import { useTodaySummary } from "@/entities/summary";
import { AddIntakeForm } from "@/features/add-intake";
import { EditIntakeActions } from "@/features/edit-intake";
import { ReviewDropActions } from "@/features/review-drop";
import { addDays, formatDay, formatMl, todayIn } from "@/shared/lib";
import { PageHeader, Section } from "@/shared/ui";

const PAGE_DAYS = 7;
const MAX_DAYS = 90;

function byLocalDay(intakes: Intake[], timezone: string): [string, Intake[]][] {
  const days = new Map<string, Intake[]>();
  for (const intake of intakes.toReversed()) {
    const day = todayIn(timezone, new Date(intake.occurred_at));
    days.set(day, [...(days.get(day) ?? []), intake]);
  }
  return [...days];
}

function dayTitle(day: string, today: string): string {
  if (day === today) return "Today";
  if (day === addDays(today, -1)) return "Yesterday";
  return formatDay(day, { weekday: "long", day: "numeric", month: "long" });
}

export function ActivityPage() {
  const summary = useTodaySummary();
  const timezone = summary.data?.timezone ?? "UTC";
  const today = summary.data?.date ?? todayIn(timezone);
  const [days, setDays] = useState(PAGE_DAYS);
  const log = useHistory(addDays(today, -(days - 1)), today);
  const pending = usePendingIntakes(summary.data?.date);
  const reviewed = (log.data?.intakes ?? []).filter((i) => i.status !== "pending");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Activity" subtitle="Every drink, and anything that needs a second look." />

      {pending.length > 0 && (
        <Section
          flush
          title="Needs review"
          description="Drops over 600 ml, like emptying the bottle, only count if you say so."
          className="border-accent/40"
        >
          <ul className="divide-y divide-line">
            {pending.map((intake) => (
              <IntakeRow
                key={intake.id}
                intake={intake}
                timezone={timezone}
                showActions
                actions={<ReviewDropActions intake={intake} />}
              />
            ))}
          </ul>
        </Section>
      )}

      <Section title="Add a drink" description="For water you drank away from the coaster.">
        <AddIntakeForm />
      </Section>

      {reviewed.length === 0 && !log.isPending ? (
        <p className="py-8 text-center text-muted">No drinks in the last {days} days.</p>
      ) : (
        byLocalDay(reviewed, timezone).map(([day, dayIntakes]) => (
          <Section
            key={day}
            flush
            title={dayTitle(day, today)}
            actions={
              <span className="text-muted tabular-nums">
                {formatMl(dayIntakes.filter(isDrink).reduce((sum, i) => sum + i.volume_ml, 0))}
              </span>
            }
          >
            <ul className="divide-y divide-line">
              {dayIntakes.map((intake) => (
                <IntakeRow
                  key={intake.id}
                  intake={intake}
                  timezone={timezone}
                  actions={
                    intake.kind === "refill" ? undefined : <EditIntakeActions intake={intake} />
                  }
                />
              ))}
            </ul>
          </Section>
        ))
      )}

      {days < MAX_DAYS && (
        <Button
          variant="ghost"
          className="self-center"
          disabled={log.isFetching}
          onClick={() => setDays(Math.min(days + PAGE_DAYS, MAX_DAYS))}
        >
          Show earlier days
        </Button>
      )}
    </div>
  );
}
