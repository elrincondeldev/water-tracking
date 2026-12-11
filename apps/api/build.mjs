import { cpSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { build } from "esbuild";

const OUT_DIR = "dist";
const require = createRequire(import.meta.url);
const sqliteDir = dirname(require.resolve("better-sqlite3/package.json"));

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

await build({
  entryPoints: ["src/main.ts"],
  outfile: join(OUT_DIR, "main.js"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  banner: {
    js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
  },
});

cpSync("drizzle", join(OUT_DIR, "drizzle"), { recursive: true });
cpSync(
  join(sqliteDir, "prebuilds", `${process.platform}-${process.arch}.node`),
  join(OUT_DIR, "better_sqlite3.node"),
);
