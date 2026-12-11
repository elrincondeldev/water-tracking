const DAY_MINUTES = 24 * 60;

export type QuietHours = { start: string; end: string };

export type ActiveDay = { quiet: boolean; elapsed_min: number; length_min: number };

export function minuteOfDay(now: Date, timezone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return value("hour") * 60 + value("minute");
}

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

// The active day runs from the end of quiet hours to their start.
export function activeDay(now: Date, timezone: string, quietHours: QuietHours): ActiveDay {
  const minute = minuteOfDay(now, timezone);
  const start = toMinutes(quietHours.start);
  const end = toMinutes(quietHours.end);
  const quiet =
    start !== end &&
    (start < end ? minute >= start && minute < end : minute >= start || minute < end);
  return {
    quiet,
    elapsed_min: (minute - end + DAY_MINUTES) % DAY_MINUTES,
    length_min: (start - end + DAY_MINUTES) % DAY_MINUTES || DAY_MINUTES,
  };
}
