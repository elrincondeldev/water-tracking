import { cx } from "@gota/ui";
import type { ComponentType, SVGProps } from "react";
import { NavLink } from "react-router";
import { coasterStatus, useDevice } from "@/entities/device";
import { usePendingIntakes } from "@/entities/intake";
import { useConnected } from "@/entities/server";
import { useTodaySummary } from "@/entities/summary";
import { formatAgo, formatGrams, useNow } from "@/shared/lib";
import { BottleIcon, ChartIcon, DropIcon, ListIcon, SettingsIcon, StatusDot } from "@/shared/ui";

type Link = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const LINKS: Link[] = [
  { to: "/", label: "Today", icon: DropIcon },
  { to: "/history", label: "History", icon: ChartIcon },
  { to: "/bottle", label: "Bottle", icon: BottleIcon },
  { to: "/activity", label: "Activity", icon: ListIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar() {
  const live = useConnected();
  const device = useDevice();
  const summary = useTodaySummary();
  const pending = usePendingIntakes(summary.data?.date).length;
  const now = useNow();
  const status = coasterStatus(device.data, live);
  const detail = !live
    ? "Showing saved data"
    : device.data?.online && summary.data
      ? summary.data.bottle_weight_g === null
        ? "Nothing on the coaster"
        : `${formatGrams(summary.data.bottle_weight_g)} on the coaster`
      : device.data?.last_seen_at
        ? `Last seen ${formatAgo(device.data.last_seen_at, now)}`
        : "Set it up in Settings";

  return (
    <aside className="flex w-52 shrink-0 flex-col px-3 pt-11 pb-3" data-tauri-drag-region>
      <div className="flex items-center gap-2 px-2 pb-4" data-tauri-drag-region>
        <span className="flex size-6 items-center justify-center rounded-md bg-accent text-on-accent">
          <DropIcon className="size-3.5" strokeWidth={1.8} />
        </span>
        <span className="font-semibold tracking-tight">Water Tracking</span>
      </div>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-0.5">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  cx(
                    "flex h-8 items-center gap-2.5 rounded-md px-2.5 transition-colors",
                    "focus-visible:outline-2 focus-visible:outline-accent",
                    isActive
                      ? "bg-text/[0.08] font-medium text-text"
                      : "text-text/80 hover:bg-text/[0.04]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={cx("size-4", isActive ? "text-accent" : "text-muted")} />
                    <span className="flex-1">{label}</span>
                    {to === "/activity" && pending > 0 && (
                      <span className="min-w-5 rounded-full bg-accent px-1.5 text-center text-[11px] leading-[18px] font-semibold text-on-accent tabular-nums">
                        {pending}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto rounded-lg bg-text/[0.04] px-3 py-2.5">
        <p className="flex items-center gap-2 text-xs font-medium">
          <StatusDot tone={status.tone} />
          {status.label}
        </p>
        <p className="mt-0.5 truncate pl-4 text-xs text-muted tabular-nums">{detail}</p>
      </div>
    </aside>
  );
}
