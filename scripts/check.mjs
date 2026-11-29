import assert from "node:assert/strict";
import { once } from "node:events";
import { readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { build, nextCli, project } from "./build.mjs";

const require = createRequire(import.meta.url);
function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: project, stdio: "inherit" });
  if (result.error || result.status !== 0) throw result.error || new Error(`Check exited ${result.status}`);
}

run([require.resolve("typescript/bin/tsc"), "--noEmit"]);
const tests = readdirSync(join(project, "tests")).filter((name) => name.endsWith(".test.mjs"));
assert.ok(tests.length, "No tests found");
run(["--test", "--test-isolation=none", ...tests.map((name) => join("tests", name))]);
const output = build();
const server = spawn(process.execPath, [nextCli, "start", "--hostname", "127.0.0.1", "--port", "0"], {
  cwd: output, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});
let log = "";
for (const stream of [server.stdout, server.stderr]) {
  stream.setEncoding("utf8");
  stream.on("data", (text) => { log += text; });
}
const exited = once(server, "exit");
try {
  let port;
  for (let attempt = 0; attempt < 150; attempt++) {
    assert.equal(server.exitCode, null, log);
    port = log.match(/http:\/\/127\.0\.0\.1:(\d+)/)?.[1];
    if (port && port !== "0") break;
    await delay(100);
  }
  assert.ok(port && port !== "0", `Production server did not start: ${log}`);
  const response = await fetch(`http://127.0.0.1:${port}`, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /chess/i);
  console.log("Next.js chess typecheck, tests, production build and HTTP smoke passed");
} finally {
  server.kill();
  const timer = setTimeout(() => server.kill("SIGKILL"), 2000);
  try { await exited; } finally {
    clearTimeout(timer);
    rmSync(output, { recursive: true, force: true });
  }
}
