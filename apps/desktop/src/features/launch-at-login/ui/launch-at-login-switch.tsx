import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart";
import { useEffect, useState } from "react";
import { Switch } from "@/shared/ui";

export function LaunchAtLoginSwitch() {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    void isEnabled()
      .then(setEnabled)
      .catch(() => setEnabled(null));
  }, []);

  const toggle = async (on: boolean) => {
    await (on ? enable() : disable());
    setEnabled(await isEnabled());
  };

  return (
    <Switch
      aria-label="Open Water Tracking at login"
      disabled={enabled === null}
      checked={enabled ?? false}
      onChange={(on) => void toggle(on)}
    />
  );
}
