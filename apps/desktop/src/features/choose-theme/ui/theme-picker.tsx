import { SegmentedControl, type SegmentedOption } from "@gota/ui";
import { useState } from "react";
import { readTheme, saveTheme, type ThemePreference } from "../model/theme";

const OPTIONS: SegmentedOption<ThemePreference>[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function ThemePicker() {
  const [theme, setTheme] = useState(readTheme);

  const change = (next: ThemePreference) => {
    setTheme(next);
    void saveTheme(next);
  };

  return <SegmentedControl label="Appearance" options={OPTIONS} value={theme} onChange={change} />;
}
