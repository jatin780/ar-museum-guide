import fs from "node:fs";
import path from "node:path";
import "dotenv/config";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import artifactRoutes from "./routes/artifactRoutes.js";
import { getStorageStatus, initDatabase } from "./store.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    ...getStorageStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/artifacts", artifactRoutes);

// Serve production Vite build when dist/ exists
const distDir = path.resolve(process.cwd(), "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

await initDatabase();

app.listen(PORT, () => {
  console.log(`AR Museum API server listening on http://127.0.0.1:${PORT}`);
});
