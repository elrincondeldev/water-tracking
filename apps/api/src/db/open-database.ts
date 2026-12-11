import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { type BetterSQLite3Database, drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

export type Db = BetterSQLite3Database<typeof schema>;
export type DbOrTx = Db | Parameters<Parameters<Db["transaction"]>[0]>[0];

const DEFAULT_MIGRATIONS_DIR = fileURLToPath(new URL("../../drizzle", import.meta.url));

export type OpenDatabaseOptions = {
  migrationsDir?: string | undefined;
  nativeBinding?: string | undefined;
};

export function openDatabase(
  path: string,
  { migrationsDir = DEFAULT_MIGRATIONS_DIR, nativeBinding }: OpenDatabaseOptions = {},
): Db {
  const sqlite = new Database(path, nativeBinding === undefined ? {} : { nativeBinding });
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: migrationsDir });
  return db;
}
