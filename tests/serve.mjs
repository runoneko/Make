import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
export async function serve(fn) {
  const url = "http://127.0.0.1:3124";
  const server = spawn(process.execPath, [".output/server/index.mjs"], {
    env: { ...process.env, PORT: "3124", HOST: "127.0.0.1" },
    stdio: "inherit",
  });
  try {
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw new Error("Production server failed");
      if (
        await fetch(url)
          .then((r) => r.ok)
          .catch(() => false)
      )
        return await fn(url);
      await wait(100);
    }
    throw new Error("Production server did not start");
  } finally {
    server.kill();
  }
}
