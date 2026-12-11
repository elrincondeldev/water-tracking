import { execFileSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const tauriDir = fileURLToPath(new URL("../src-tauri", import.meta.url));
const serverDir = join(tauriDir, "resources", "server");
const binariesDir = join(tauriDir, "binaries");

// Homebrew's node links against Homebrew dylibs and can't be copied into an app bundle.
function isSelfContained(binary) {
  const libs = execFileSync("otool", ["-L", binary], { encoding: "utf8" }).split("\n").slice(1);
  return libs.every((line) => !line.trim() || /^\s*\/(usr\/lib|System)\//.test(line));
}

function nvmCandidates() {
  const major = readFileSync(join(root, ".nvmrc"), "utf8").trim();
  const dir = join(homedir(), ".nvm", "versions", "node");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((version) => version.startsWith(`v${major}.`))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map((version) => join(dir, version, "bin", "node"));
}

function findNode() {
  const candidates = [process.env.GOTA_NODE_BINARY, process.execPath, ...nvmCandidates()];
  const node = candidates.find((path) => path && existsSync(path) && isSelfContained(path));
  if (!node) {
    throw new Error(
      "No self-contained Node binary found. Install the official Node from .nvmrc (e.g. `nvm install`) or set GOTA_NODE_BINARY.",
    );
  }
  return node;
}

const triple = execFileSync("rustc", ["-vV"], { encoding: "utf8" }).match(/^host: (.+)$/m)?.[1];
if (!triple) throw new Error("Can't read the Rust host triple from `rustc -vV`.");

execFileSync("pnpm", ["--filter", "api", "build"], { cwd: root, stdio: "inherit" });

rmSync(serverDir, { recursive: true, force: true });
cpSync(join(root, "apps", "api", "dist"), serverDir, { recursive: true });

const node = findNode();
mkdirSync(binariesDir, { recursive: true });
const sidecar = join(binariesDir, `gota-node-${triple}`);
cpSync(node, sidecar);
chmodSync(sidecar, 0o755);

console.log(
  `Server ready: ${serverDir}\nNode ${execFileSync(sidecar, ["-v"], { encoding: "utf8" }).trim()} from ${node}`,
);
