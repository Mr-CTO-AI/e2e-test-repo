/**
 * Minimal smoke test to confirm the app still boots and serves traffic
 * after the express 4->5 and typescript 4->7 dependency bumps.
 *
 * Usage: npm run smoke-test
 */
const http = require("http");
const { spawn } = require("child_process");

const PORT = process.env.PORT || 3000;
const BOOT_TIMEOUT_MS = 5000;

function waitForHealth(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;

  return new Promise((resolve, reject) => {
    function attempt() {
      const req = http.get({ host: "localhost", port, path: "/health" }, (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          if (res.statusCode === 200) {
            try {
              const parsed = JSON.parse(body);
              if (parsed.ok === true) {
                resolve();
                return;
              }
            } catch (e) {
              // fall through to retry
            }
          }
          retryOrFail();
        });
      });

      req.on("error", retryOrFail);
    }

    function retryOrFail() {
      if (Date.now() > deadline) {
        reject(new Error("Timed out waiting for server to become healthy"));
        return;
      }
      setTimeout(attempt, 200);
    }

    attempt();
  });
}

async function main() {
  console.log("Starting server for smoke test...");
  const child = spawn(process.execPath, ["src/index.js"], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "inherit",
  });

  const cleanup = () => {
    if (!child.killed) {
      child.kill();
    }
  };

  process.on("exit", cleanup);

  try {
    await waitForHealth(PORT, BOOT_TIMEOUT_MS);
    console.log("Smoke test passed: server booted and /health responded ok.");
    cleanup();
    process.exit(0);
  } catch (err) {
    console.error("Smoke test failed:", err.message);
    cleanup();
    process.exit(1);
  }
}

main();
