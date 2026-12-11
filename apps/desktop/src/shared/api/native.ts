import { invoke } from "@tauri-apps/api/core";

export type ServerInfo = {
  managed: boolean;
  running: boolean;
  port: number;
  lan_ip: string | null;
  device_token: string | null;
  data_dir: string;
};

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export const native = {
  serverInfo: () => call<ServerInfo>("server_info"),
  restartServer: () => call<ServerInfo>("restart_server"),
  setDeviceToken: (token: string) => call<ServerInfo>("set_device_token", { token }),
  regenerateDeviceToken: () => call<ServerInfo>("regenerate_device_token"),
  openDashboard: (path?: string) => call<void>("open_dashboard", { path: path ?? null }),
  revealDataFolder: () => call<void>("reveal_data_folder"),
};
