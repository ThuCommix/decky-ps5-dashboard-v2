#!/usr/bin/env node
// Compiles the pure logic modules + locales to CommonJS (so Node can require them without a test
// framework dependency), marks the output as CommonJS, then runs tests/*.test.mjs with node:test.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, ".test-dist");
const tsc = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");

fs.rmSync(out, { recursive: true, force: true });
try {
  execFileSync(tsc, ["-p", path.join(root, "tsconfig.test.json")], { cwd: root, stdio: "inherit" });
} catch {
  process.exit(1);
}
fs.writeFileSync(path.join(out, "package.json"), '{"type":"commonjs"}\n');

const tests = fs
  .readdirSync(path.join(root, "tests"))
  .filter((f) => f.endsWith(".test.mjs"))
  .sort()
  .map((f) => path.join(root, "tests", f));

const result = spawnSync(process.execPath, ["--test", ...tests], { cwd: root, stdio: "inherit" });
fs.rmSync(out, { recursive: true, force: true });
process.exit(result.status ?? 1);
