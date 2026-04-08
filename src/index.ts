import express, { Request, Response } from "express";
import _ from "lodash";

const app = express();
const PORT: number = parseInt(process.env.PORT ?? "3000", 10);

app.get("/", (_req: Request, res: Response): void => {
  const greeting: string = _.capitalize("hello world");
  res.json({ message: greeting, timestamp: new Date() });
});

app.get("/health", (_req: Request, res: Response): void => {
  res.json({ ok: true });
});

app.get("/api/data", (req: Request, res: Response): void => {
  const apiKey: string = process.env.API_KEY ?? "";
  if (!apiKey || req.headers.authorization !== `Bearer ${apiKey}`) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.json({ data: [1, 2, 3] });
});

app.listen(PORT, (): void => {
  process.stdout.write(`Server running on port ${PORT}\n`);
});
