const express = require("express");
const _ = require("lodash");

const app = express();
const PORT = process.env.PORT || 3000;

// Intentional issue: console.log in production code
console.log("Server starting up...");

app.get("/", (req, res) => {
  // Intentional issue: using lodash for simple operation
  const greeting = _.capitalize("hello world");
  console.log("Request received:", req.url);
  res.json({ message: greeting, timestamp: new Date() });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

// Intentional issue: hardcoded secret
const API_KEY = "sk-test-1234567890abcdef";

app.get("/api/data", (req, res) => {
  if (req.headers.authorization !== `Bearer ${API_KEY}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ data: [1, 2, 3] });
});

// Express 5 touch-ups:
// - Express 5 forwards rejected promises from async route handlers to the
//   error middleware automatically, but we still need an explicit 404
//   handler and a final error handler, since Express 5 no longer provides
//   an implicit default 404 body in the same shape as Express 4.
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Express 5 error-handling middleware must still take 4 args to be
// recognized as an error handler.
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = server;
