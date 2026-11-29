import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
export const nextCli = require.resolve("next/dist/bin/next");
export const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function buildLocation() {
  const cache = process.env.KYKEON_PROJECT_CACHE || join(project, "..", ".next-chess-builds");
  return join(cache, "last-build.txt");
}

function build() {
  // Keep generated artifacts outside the checkpointed source workspace.
  const cache = process.env.KYKEON_PROJECT_CACHE || join(project, "..", ".next-chess-builds");
  mkdirSync(cache, { recursive: true });
  if (existsSync(buildLocation())) rmSync(readFileSync(buildLocation(), "utf8"), { recursive: true, force: true });
  const output = mkdtempSync(join(cache, "build-"));
  for (const entry of readdirSync(project)) {
    if (["node_modules", ".next", ".git", ".jj"].includes(entry)) continue;
    cpSync(join(project, entry), join(output, entry), { recursive: true });
  }
  symlinkSync(dirname(dirname(require.resolve("next/package.json"))), join(output, "node_modules"), "dir");
  writeFileSync(buildLocation(), output);
  const quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
  writeFileSync(join(cache, "run-build.sh"),
    `#!/bin/sh\nset -eu\ncd ${quote(output)}\n${quote(process.execPath)} ${quote(nextCli)} build --webpack\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build();
}
