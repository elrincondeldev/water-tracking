import { RouterProvider } from "react-router";
import { router } from "./routing/router";

export function DashboardApp() {
  return <RouterProvider router={router} />;
}
