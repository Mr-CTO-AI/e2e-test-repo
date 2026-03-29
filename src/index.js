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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
