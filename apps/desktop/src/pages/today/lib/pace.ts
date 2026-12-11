import type { Settings, TodaySummary } from "@gota/contracts";
import { activeDay } from "@/shared/lib";

const BEHIND_FROM_ML = 100;

export type Pace = { kind: "met" | "on-track" | "resting" } | { kind: "behind"; behind_ml: number };

export function paceFor(summary: TodaySummary, settings: Settings, now: Date): Pace {
  if (summary.goal_ml > 0 && summary.total_ml >= summary.goal_ml) return { kind: "met" };
  const day = activeDay(now, settings.timezone, settings.quiet_hours);
  if (day.quiet) return { kind: "resting" };
  const expected_ml = summary.goal_ml * Math.min(day.elapsed_min / day.length_min, 1);
  const behind_ml = Math.round((expected_ml - summary.total_ml) / 10) * 10;
  return behind_ml >= BEHIND_FROM_ML ? { kind: "behind", behind_ml } : { kind: "on-track" };
}
