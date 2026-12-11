# Water Tracking for macOS

The Water Tracking control panel. It lives in the menu bar, opens a dashboard window, and runs the Water Tracking API itself, so the coaster talks straight to this Mac.

- **Popover** (click the drop in the menu bar): today's progress, quick add, the last few sips, pause reminders.
- **Dashboard** (↗ in the popover, or "Open Water Tracking…" in the menu bar icon's menu): Today, History, Bottle, Activity and Settings.

## Install

```bash
pnpm --filter desktop app:build --bundles app
cp -R "apps/desktop/src-tauri/target/release/bundle/macos/Water Tracking.app" /Applications/
```

The build copies a self-contained Node binary into the app. Homebrew's `node` links against Homebrew libraries and is skipped; the build uses the official Node from `.nvmrc` (`nvm install`) or `GOTA_NODE_BINARY`.

The first launch opens Settings:

1. Under **Connect the coaster**, copy the serial commands (server address and device token) and paste them into the coaster's serial console (`pio device monitor -b 115200`). If the coaster already has a token, use **Use existing token…** instead.
2. Allow notifications, and allow `gota-node` to accept incoming connections if macOS asks.
3. Turn on **Open Water Tracking at login**.

The app isn't signed, so the first time macOS may refuse to open it: right-click Water Tracking.app → Open.

## Data

Everything lives in `~/Library/Application Support/app.gota.desktop/`: `gota.db` (the history) and `device-token`. Back up `gota.db` while Water Tracking is quit. The server log is in `~/Library/Logs/app.gota.desktop/server.log`.

## Develop

```bash
pnpm --filter desktop app:dev
```

This runs `pnpm dev` (API in watch mode plus the UI) and opens the app against it; the API reads its token from `.env`. Development builds don't start the bundled server. Notifications only work in the bundled app. `pnpm dev` alone serves the dashboard at http://localhost:1420 (add `?window=popover` for the popover).
