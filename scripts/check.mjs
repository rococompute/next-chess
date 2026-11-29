import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { buildLocation, nextCli } from "./build.mjs";

const output = readFileSync(buildLocation(), "utf8");
assert.ok(existsSync(join(output, ".next/BUILD_ID")), "Production build missing");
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
