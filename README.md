# Water Tracking

A smart coaster that tracks how much water you drink, without typing anything.

Put your bottle on the coaster, drink, put it back. The coaster weighs the bottle, and a Mac app turns every change in weight into sips and refills, shows your progress toward a daily goal, and reminds you to drink only when you fall behind. Everything stays on your own network: no cloud, no accounts, no subscriptions.

## How it works

The coaster is a 3D-printed base with a load cell, an HX711 and an ESP32-S3. It only measures: it waits for the weight to settle (the water sloshes for about a second), then reports stable weights over Wi-Fi. The Mac decides what they mean.

| What the scale sees since the last stable weight | What the app records |
|---|---|
| 5–600 g lighter | A sip of that many ml (1 g of water = 1 ml) |
| 5 g or more heavier | A refill, not counted |
| More than 600 g lighter | Pending: the app asks whether you drank it or poured it out |
| Less than 5 g of change | Nothing yet; small sips add up until they cross 5 g |

The raw events from the coaster are stored append-only, and drinks are derived from them, so the history can always be recomputed.

## What you need

- ESP32-S3 DevKit with native USB
- HX711 load cell amplifier
- 10 kg single-point load cell
- A 3D-printed base and a floating cover for the bottle
- A USB-C cable and a 5 V supply
- A Mac (Apple silicon or Intel) on the same network

Wiring, assembly, calibration and troubleshooting are in [docs/hardware.md](docs/hardware.md). Two things matter most: power the HX711 from 3.3 V, never 5 V, and make sure the cover touches nothing but the load cell before you calibrate.

## Get started

Requirements: [Node 24](https://nodejs.org) (`nvm install` reads `.nvmrc`), [pnpm 9](https://pnpm.io), [Rust](https://rustup.rs), Xcode Command Line Tools, and [PlatformIO](https://platformio.org) for the firmware.

```bash
pnpm install
```

### 1. Flash the coaster

```bash
pio run -d firmware -t upload
pio device monitor -b 115200
```

In the serial console, tare with the plate empty and calibrate with a bottle of known weight:

```
tare
cal 1531
```

### 2. Build and install the Mac app

```bash
pnpm --filter desktop app:build --bundles app
cp -R "apps/desktop/src-tauri/target/release/bundle/macos/Water Tracking.app" /Applications/
```

The app isn't signed: the first time, right-click it and choose Open.

### 3. Connect them

The first launch opens Settings. Copy the commands under **Connect the coaster** into the serial console, together with your Wi-Fi:

```
set wifi.ssid <network>
set wifi.pass <password>
set api.url http://<your Mac's address>:3000
set api.token <token from Settings>
reboot
```

Settings are stored on the coaster, never in the source tree. More details in [apps/desktop/README.md](apps/desktop/README.md).

## Develop

```bash
pnpm dev        # API and UI in watch mode (UI on http://localhost:1420)
pnpm check      # Biome, TypeScript and Steiger
pnpm test       # Vitest, no hardware needed
pio test -d firmware -e native
```

`pnpm dev` needs a `.env` with a device token (see `.env.example`). [node-sim](apps/node-sim/README.md) replays recorded sessions from `fixtures/sessions/` against the API, so every feature can be tried without the coaster.

## Repository

| Path | What it is |
|---|---|
| `firmware/` | Coaster firmware (PlatformIO, Arduino-ESP32, HX711, ArduinoJson) |
| `apps/desktop/` | macOS app (Tauri + React): menu bar popover and dashboard window |
| `apps/api/` | API bundled inside the app (Node, Fastify, SQLite): turns weights into drinks |
| `apps/node-sim/` | Simulated coaster that replays recorded sessions |
| `packages/` | Shared contracts, API client and UI tokens |
| `docs/` | [Hardware](docs/hardware.md) and the [node ↔ API protocol](docs/protocol.md) |

## License

[MIT](LICENSE)
