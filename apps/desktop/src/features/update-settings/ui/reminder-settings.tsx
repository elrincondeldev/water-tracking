import type { Settings } from "@gota/contracts";
import { useState } from "react";
import { apiClient, useApiMutation } from "@/shared/api";
import { inputClass, Row, Section, Switch } from "@/shared/ui";

const TIMEZONES = Intl.supportedValuesOf("timeZone");
const IDLE_OPTIONS_MIN = [30, 45, 60, 90, 120, 180];

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return Number.isInteger(hours) ? `${hours} h` : `${Math.floor(hours)} h ${minutes % 60} min`;
}

export function ReminderSettings({ settings }: { settings: Settings }) {
  const [draft, setDraft] = useState(settings);
  const save = useApiMutation(apiClient.putSettings);
  const update = (next: Settings) => {
    setDraft(next);
    save.mutate(next);
  };
  const reminders = (patch: Partial<Settings["reminders"]>) =>
    update({ ...draft, reminders: { ...draft.reminders, ...patch } });
  const quiet = (patch: Partial<Settings["quiet_hours"]>) =>
    update({ ...draft, quiet_hours: { ...draft.quiet_hours, ...patch } });
  const idleOptions = [...new Set([...IDLE_OPTIONS_MIN, draft.reminders.idle_min])].sort(
    (a, b) => a - b,
  );
  const off = !draft.reminders.enabled;

  return (
    <Section
      flush
      title="Reminders"
      description="Gentle notifications on this Mac when you go too long without drinking."
      actions={
        <span aria-live="polite" className="text-xs text-muted">
          {save.isPending ? "Saving…" : save.isError ? "" : save.isSuccess ? "Saved" : ""}
        </span>
      }
    >
      <Row label="Remind me to drink">
        <Switch
          aria-label="Remind me to drink"
          checked={draft.reminders.enabled}
          onChange={(enabled) => reminders({ enabled })}
        />
      </Row>
      <Row label="After going without a drink for">
        <select
          aria-label="Minutes without a drink"
          disabled={off}
          value={draft.reminders.idle_min}
          onChange={(e) => reminders({ idle_min: Number(e.target.value) })}
          className={inputClass}
        >
          {idleOptions.map((minutes) => (
            <option key={minutes} value={minutes}>
              {formatMinutes(minutes)}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Also when I fall behind the day's pace">
        <Switch
          aria-label="Remind me when I fall behind"
          disabled={off}
          checked={draft.reminders.pace_enabled}
          onChange={(pace_enabled) => reminders({ pace_enabled })}
        />
      </Row>
      <Row label="Quiet hours" hint="No reminders, and the day's pace starts when they end.">
        <input
          aria-label="Quiet hours start"
          type="time"
          required
          value={draft.quiet_hours.start}
          onChange={(e) => e.target.value && quiet({ start: e.target.value })}
          className={inputClass}
        />
        <span className="text-muted">to</span>
        <input
          aria-label="Quiet hours end"
          type="time"
          required
          value={draft.quiet_hours.end}
          onChange={(e) => e.target.value && quiet({ end: e.target.value })}
          className={inputClass}
        />
      </Row>
      <Row label="Time zone" hint="Days start at midnight here.">
        <select
          aria-label="Time zone"
          value={draft.timezone}
          onChange={(e) => update({ ...draft, timezone: e.target.value })}
          className={`${inputClass} max-w-56`}
        >
          {TIMEZONES.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>
      </Row>
      {save.isError && <p className="px-4 py-2 text-xs text-danger">{save.error.message}</p>}
    </Section>
  );
}
