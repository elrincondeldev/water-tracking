import { Button } from "@gota/ui";
import { coasterStatus, useDevice } from "@/entities/device";
import { useGoal, useSettings } from "@/entities/preference";
import { useConnected, useServerInfo } from "@/entities/server";
import { ThemePicker } from "@/features/choose-theme";
import { LaunchAtLoginSwitch } from "@/features/launch-at-login";
import { NodeConnection } from "@/features/node-connection";
import { RestartServerButton } from "@/features/restart-server";
import { GoalForm } from "@/features/update-goal";
import { ReminderSettings } from "@/features/update-settings";
import { native } from "@/shared/api";
import { formatAgo, formatGrams, useNow } from "@/shared/lib";
import { PageHeader, Row, Section, StatusDot } from "@/shared/ui";

function signalLabel(rssi_dbm: number): string {
  if (rssi_dbm >= -60) return "Strong";
  if (rssi_dbm >= -70) return "Good";
  if (rssi_dbm >= -80) return "Weak";
  return "Very weak";
}

export function SettingsPage() {
  const live = useConnected();
  const goal = useGoal();
  const settings = useSettings();
  const device = useDevice();
  const server = useServerInfo();
  const now = useNow();
  const status = coasterStatus(device.data, live);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Settings" />

      <Section title="Daily goal" description="How much water you aim to drink each day.">
        {goal.data ? (
          <GoalForm dailyMl={goal.data.daily_ml} />
        ) : (
          <p className="text-muted">Loading…</p>
        )}
      </Section>

      {settings.data && <ReminderSettings settings={settings.data} />}

      <Section flush title="Coaster">
        <Row label="Status">
          <StatusDot tone={status.tone} />
          {status.label}
        </Row>
        {device.data && (
          <>
            <Row label="Last seen">
              {device.data.last_seen_at ? formatAgo(device.data.last_seen_at, now) : "Never"}
            </Row>
            <Row label="Weight now">
              {device.data.weight_g === null ? "—" : formatGrams(device.data.weight_g)}
            </Row>
            <Row label="Wi-Fi signal">
              {device.data.rssi_dbm === null
                ? "—"
                : `${signalLabel(device.data.rssi_dbm)} · ${device.data.rssi_dbm} dBm`}
            </Row>
            <Row
              label="Calibrated"
              hint={
                device.data.calibrated === false
                  ? "Calibrate it from the serial console: tare, then cal <grams>."
                  : undefined
              }
            >
              {device.data.calibrated === null ? "—" : device.data.calibrated ? "Yes" : "No"}
            </Row>
            <Row label="Firmware">{device.data.firmware ?? "—"}</Row>
            <Row label="Device id">
              <span className="font-mono text-xs select-text">{device.data.id}</span>
            </Row>
          </>
        )}
      </Section>

      <NodeConnection />

      <Section flush title="This Mac">
        <Row label="Appearance">
          <ThemePicker />
        </Row>
        <Row label="Open Water Tracking at login">
          <LaunchAtLoginSwitch />
        </Row>
        {server.data?.managed && (
          <>
            <Row
              label="Server"
              hint={
                server.data.running
                  ? `Running on port ${server.data.port}`
                  : "Stopped. Check that nothing else uses the port."
              }
            >
              <RestartServerButton variant="ghost" />
            </Row>
            <Row
              label="Data"
              hint="Your whole history lives in gota.db. Back it up by copying it while Water Tracking is quit."
            >
              <Button variant="ghost" onClick={() => void native.revealDataFolder()}>
                Show in Finder
              </Button>
            </Row>
          </>
        )}
      </Section>
    </div>
  );
}
