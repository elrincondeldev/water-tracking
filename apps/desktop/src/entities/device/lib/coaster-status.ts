import type { Device } from "@gota/contracts";
import type { StatusTone } from "@/shared/ui";

export type CoasterStatus = { tone: StatusTone; label: string };

export function coasterStatus(device: Device | null | undefined, live: boolean): CoasterStatus {
  if (!live) return { tone: "error", label: "Server not responding" };
  if (device === undefined) return { tone: "idle", label: "Connecting…" };
  if (device === null) return { tone: "idle", label: "No coaster yet" };
  return device.online
    ? { tone: "ok", label: "Coaster online" }
    : { tone: "idle", label: "Coaster offline" };
}
