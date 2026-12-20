import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const nextBin = require.resolve("next/dist/bin/next");
const env = { ...process.env };

function canLoadNativeWindowsSwc() {
  if (process.platform !== "win32") return true;
  const pkg = `@next/swc-win32-${process.arch}-msvc`;
  try {
    require(pkg);
    return true;
  } catch {
    return false;
  }
}

if (!env.NEXT_TEST_WASM && !canLoadNativeWindowsSwc()) {
  try {
    const wasmDir = path.dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
    env.NEXT_TEST_WASM = "1";
    env.NEXT_TEST_WASM_DIR = wasmDir;
    if ((args[0] === "dev" || args[0] === "build") && !args.includes("--webpack") && !args.includes("--turbopack")) {
      args.push("--webpack");
    }
    console.warn("[next-run] Native Windows SWC blocked; falling back to @next/swc-wasm-nodejs with --webpack.");
  } catch {
    // Fall through to Next.js default behavior if WASM bindings are unavailable.
  }
}

const child = spawn(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
  env,
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    if (!child.killed) child.kill(sig);
  });
}

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});

