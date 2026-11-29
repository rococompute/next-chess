import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
export const nextCli = require.resolve("next/dist/bin/next");
export const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function build() {
  // Keep generated artifacts outside the checkpointed source workspace.
  const cache = process.env.KYKEON_PROJECT_CACHE || join(project, "..", ".next-chess-builds");
  mkdirSync(cache, { recursive: true });
  const output = mkdtempSync(join(cache, "build-"));
  for (const entry of readdirSync(project)) {
    if (["node_modules", ".next", ".git", ".jj"].includes(entry)) continue;
    cpSync(join(project, entry), join(output, entry), { recursive: true });
  }
  symlinkSync(dirname(dirname(require.resolve("next/package.json"))), join(output, "node_modules"), "dir");
  const result = spawnSync(process.execPath, [nextCli, "build", "--webpack"], {
    cwd: output, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (result.error || result.status !== 0 || !existsSync(join(output, ".next", "BUILD_ID"))) {
    rmSync(output, { recursive: true, force: true });
    throw result.error || new Error(`Next.js build failed (${result.status})`);
  }
  return output;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = build();
  console.log(`Production build completed: ${output}`);
  rmSync(output, { recursive: true, force: true });
}
