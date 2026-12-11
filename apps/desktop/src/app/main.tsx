import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { applyTheme, readTheme } from "@/features/choose-theme";
import { DashboardApp } from "./dashboard-app";
import { PopoverApp } from "./popover-app";
import { persistOptionsFor, queryClient } from "./query/query-client";
import "./styles/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");

// Outside Tauri (plain `vite`), ?window=popover previews the popover.
const windowLabel = isTauri()
  ? getCurrentWindow().label
  : (new URLSearchParams(location.search).get("window") ?? "dashboard");
document.documentElement.dataset.window = windowLabel;
if (isTauri()) document.documentElement.dataset.shell = "tauri";
void applyTheme(readTheme());

createRoot(root).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptionsFor(windowLabel)}
    >
      {windowLabel === "popover" ? <PopoverApp /> : <DashboardApp />}
    </PersistQueryClientProvider>
  </StrictMode>,
);
