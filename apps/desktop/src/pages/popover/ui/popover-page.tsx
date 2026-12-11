import { Button, formatTime } from "@gota/ui";
import { coasterStatus, useDevice } from "@/entities/device";
import { isDrink, useHistory, usePendingIntakes } from "@/entities/intake";
import { useConnected, useServerInfo } from "@/entities/server";
import { useTodaySummary } from "@/entities/summary";
import { QuickAdd } from "@/features/add-intake";
import { RestartServerButton } from "@/features/restart-server";
import { SnoozeReminders } from "@/features/snooze-reminders";
import { native } from "@/shared/api";
import { formatDay, useNow } from "@/shared/lib";
import { ArrowUpRightIcon, ChevronRightIcon, DropIcon, IconButton } from "@/shared/ui";
import { ConnectionStatus } from "./connection-status";
import { RecentIntakes } from "./recent-intakes";
import { TodayOverview } from "./today-overview";

const RECENT_SIPS = 3;

const openDashboard = (path?: string) => void native.openDashboard(path);

export function PopoverPage() {
  const live = useConnected();
  const summary = useTodaySummary();
  const device = useDevice();
  const server = useServerInfo();
  const today = useHistory(summary.data?.date, summary.data?.date);
  const pending = usePendingIntakes(summary.data?.date);
  const now = useNow();

  if (!summary.data) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center gap-3 p-8 text-center">
        <DropIcon className="size-8 text-muted/60" strokeWidth={1.1} />
        {summary.isError ? (
          <>
            <div>
              <p className="font-semibold">Water Tracking's server isn't responding</p>
              <p className="mt-1 text-muted">
                {server.data?.managed
                  ? "Restart it, or open Water Tracking to check the details."
                  : "Start the API with pnpm dev."}
              </p>
            </div>
            <div className="flex gap-2">
              {server.data?.managed && <RestartServerButton />}
              <Button variant="ghost" onClick={() => openDashboard("/settings")}>
                Open Water Tracking
              </Button>
            </div>
          </>
        ) : (
          <p className="text-muted">Loading…</p>
        )}
      </main>
    );
  }

  const { data } = summary;
  const recent = (today.data?.intakes ?? []).filter(isDrink).toReversed().slice(0, RECENT_SIPS);
  const stale = !live && summary.isError;
  const coaster = coasterStatus(device.data, live);
  const status = stale
    ? `Offline · ${formatTime(new Date(summary.dataUpdatedAt).toISOString(), data.timezone)}`
    : !live
      ? "Reconnecting…"
      : coaster.label;

  return (
    <main className="flex h-dvh flex-col gap-4 p-4">
      <header className="flex items-start justify-between">
        <div className="px-1">
          <h1 className="font-semibold">Today</h1>
          <p className="text-xs text-muted">
            {formatDay(data.date, { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <div className="-mr-1.5 flex items-center gap-1">
          <ConnectionStatus label={status} healthy={coaster.tone === "ok"} />
          <IconButton
            aria-label="Open Water Tracking"
            title="Open Water Tracking"
            onClick={() => openDashboard()}
          >
            <ArrowUpRightIcon className="size-4" />
          </IconButton>
        </div>
      </header>

      <TodayOverview summary={data} now={now} dimmed={stale} />
      <QuickAdd presets_ml={[150, 250, 500]} className="px-1" />

      {pending.length > 0 && (
        <button
          type="button"
          onClick={() => openDashboard("/activity")}
          className="flex items-center justify-between rounded-xl border border-accent/30 bg-accent-soft px-3 py-2 text-left text-xs font-medium text-accent-strong transition-colors hover:border-accent/60"
        >
          {pending.length === 1
            ? "1 large drop to review"
            : `${pending.length} large drops to review`}
          <ChevronRightIcon className="size-3.5" />
        </button>
      )}

      <RecentIntakes intakes={recent} timezone={data.timezone} />

      <footer className="-mx-4 -mb-4 border-t border-pane-line px-4 py-2.5">
        <SnoozeReminders timezone={data.timezone} now={now} />
      </footer>
    </main>
  );
}
