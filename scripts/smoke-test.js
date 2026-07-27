/**
 * Minimal smoke test: boots the app, hits /health, and exits non-zero on
 * failure. Used in CI to verify the app still starts and serves requests
 * after dependency version bumps (see package.json).
 */
const http = require("http");
const { spawn } = require("child_process");

const PORT = process.env.PORT || 3999;
const TIMEOUT_MS = 10000;

const server = spawn("node", ["src/index.js"], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"],
});

let settled = false;

function finish(code, message) {
  if (settled) return;
  settled = true;
  if (message) {
    console[code === 0 ? "log" : "error"](message);
  }
  server.kill();
  process.exit(code);
}

const timeout = setTimeout(() => {
  finish(1, `Smoke test timed out after ${TIMEOUT_MS}ms waiting for server`);
}, TIMEOUT_MS);

server.stdout.on("data", (chunk) => {
  const text = chunk.toString();
  if (text.includes("Server running on port")) {
    checkHealth();
  }
});

server.on("error", (err) => {
  finish(1, `Failed to start server: ${err.message}`);
});

server.on("exit", (code) => {
  if (!settled && code !== null && code !== 0) {
    finish(1, `Server process exited early with code ${code}`);
  }
});

function checkHealth() {
  const req = http.get(`http://localhost:${PORT}/health`, (res) => {
    let body = "";
    res.on("data", (d) => (body += d));
    res.on("end", () => {
      clearTimeout(timeout);
      if (res.statusCode === 200 && JSON.parse(body).ok === true) {
        finish(0, "Smoke test passed: server started and /health responded 200 OK");
      } else {
        finish(1, `Smoke test failed: unexpected /health response (${res.statusCode}): ${body}`);
      }
    });
  });
  req.on("error", (err) => {
    clearTimeout(timeout);
    finish(1, `Smoke test failed: could not reach /health: ${err.message}`);
  });
}
