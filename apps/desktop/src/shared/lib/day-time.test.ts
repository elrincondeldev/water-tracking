import { describe, expect, it } from "vitest";
import { activeDay, toMinutes } from "./day-time";

const quietHours = { start: "22:00", end: "08:00" };
const madrid = (time: string) => new Date(`2026-11-10T${time}:00.000+01:00`);

describe("activeDay", () => {
  it("counts the active day from the end of quiet hours", () => {
    expect(activeDay(madrid("13:00"), "Europe/Madrid", quietHours)).toEqual({
      quiet: false,
      elapsed_min: 300,
      length_min: 840,
    });
  });

  it("is quiet across midnight", () => {
    expect(activeDay(madrid("23:30"), "Europe/Madrid", quietHours).quiet).toBe(true);
    expect(activeDay(madrid("07:59"), "Europe/Madrid", quietHours).quiet).toBe(true);
  });

  it("has no quiet time when start equals end", () => {
    const day = activeDay(madrid("03:00"), "Europe/Madrid", { start: "00:00", end: "00:00" });
    expect(day).toEqual({ quiet: false, elapsed_min: 180, length_min: 1440 });
  });

  it("parses times of day", () => {
    expect(toMinutes("07:45")).toBe(465);
  });
});
