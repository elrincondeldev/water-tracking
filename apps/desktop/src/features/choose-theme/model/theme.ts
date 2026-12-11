import { setTheme } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "gota.theme";

export function readTheme(): ThemePreference {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

export async function applyTheme(theme: ThemePreference): Promise<void> {
  if (isTauri()) await setTheme(theme === "system" ? null : theme);
}

export async function saveTheme(theme: ThemePreference): Promise<void> {
  localStorage.setItem(STORAGE_KEY, theme);
  await applyTheme(theme);
}
