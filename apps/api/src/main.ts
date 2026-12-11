import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { buildApp } from "./app";
import { loadConfig } from "./config";
import { ensureDefaults } from "./db/ensure-defaults";
import { openDatabase } from "./db/open-database";

const config = loadConfig(process.env);
mkdirSync(dirname(config.DATABASE_PATH), { recursive: true });
const db = openDatabase(config.DATABASE_PATH, {
  migrationsDir: config.MIGRATIONS_DIR,
  nativeBinding: config.SQLITE_BINDING,
});
ensureDefaults(db, new Date());

const app = buildApp({ db, deviceToken: config.GOTA_DEVICE_TOKEN, logger: true });

const shutdown = () => {
  void app.close().then(() => process.exit(0));
};
for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, shutdown);

// The macOS app holds our stdin open; when it quits or crashes the pipe closes.
if (config.GOTA_EXIT_WITH_PARENT) {
  process.stdin.once("close", shutdown).resume();
}

await app.listen({ host: config.HOST, port: config.PORT });
