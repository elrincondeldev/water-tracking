import type { Settings, TodaySummary } from "@gota/contracts";
import { describe, expect, it } from "vitest";
import { paceFor } from "./pace";

const settings: Settings = {
  timezone: "Europe/Madrid",
  reminders: { enabled: true, idle_min: 90, pace_enabled: true },
  quiet_hours: { start: "22:00", end: "08:00" },
};

const summary: TodaySummary = {
  date: "2026-11-10",
  timezone: "Europe/Madrid",
  total_ml: 500,
  goal_ml: 2800,
  progress: 500 / 2800,
  last_intake_at: null,
  bottle_weight_g: null,
};

const madrid = (time: string) => new Date(`2026-11-10T${time}:00.000+01:00`);

describe("paceFor", () => {
  it("is behind when below the share of the goal for the time of day", () => {
    // 15:00 is half of the 08:00–22:00 day: 1400 ml expected.
    expect(paceFor(summary, settings, madrid("15:00"))).toEqual({ kind: "behind", behind_ml: 900 });
  });

  it("is on track when close to the expected amount", () => {
    expect(paceFor({ ...summary, total_ml: 1350 }, settings, madrid("15:00")).kind).toBe(
      "on-track",
    );
  });

  it("is met once the goal is reached, even during quiet hours", () => {
    expect(paceFor({ ...summary, total_ml: 2800 }, settings, madrid("23:00")).kind).toBe("met");
  });

  it("rests during quiet hours", () => {
    expect(paceFor(summary, settings, madrid("06:00")).kind).toBe("resting");
  });
});
