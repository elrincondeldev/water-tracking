import { createHashRouter } from "react-router";
import { ActivityPage } from "@/pages/activity";
import { BottlePage } from "@/pages/bottle";
import { HistoryPage } from "@/pages/history";
import { SettingsPage } from "@/pages/settings";
import { TodayPage } from "@/pages/today";
import { DashboardLayout } from "../layout/dashboard-layout";

export const router = createHashRouter([
  {
    element: <DashboardLayout />,
    children: [
      { index: true, element: <TodayPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "bottle", element: <BottlePage /> },
      { path: "activity", element: <ActivityPage /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
]);
