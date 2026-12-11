import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import { useLiveUpdates } from "@/features/live-updates";
import { Sidebar } from "@/widgets/sidebar";

export function DashboardLayout() {
  useLiveUpdates();
  const { pathname } = useLocation();
  const scroller = useRef<HTMLElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to the top whenever the page changes
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-dvh">
      <Sidebar />
      <main ref={scroller} className="flex-1 overflow-y-auto border-l border-line bg-surface">
        <div
          className="sticky top-0 z-10 h-10 bg-surface/80 backdrop-blur-md"
          data-tauri-drag-region
        />
        <div className="mx-auto max-w-4xl px-8 pt-1 pb-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
