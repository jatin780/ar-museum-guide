import { Router } from "express";
import {
  createArtifact,
  deleteArtifact,
  getAdminStats,
  getArtifactById,
  incrementArtifactViews,
  listArtifacts,
  updateArtifact,
} from "../store.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search = "", civilization = "All" } = req.query;
    const artifacts = await listArtifacts({ search, civilization });
    res.json({ artifacts });
  } catch (err) {
    console.error("List artifacts error:", err);
    res.status(500).json({ error: "Failed to load artifacts." });
  }
});

router.get("/admin/stats", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const stats = await getAdminStats();
    res.json({ stats });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Failed to load dashboard stats." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const artifact = await getArtifactById(req.params.id);
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found." });
    }
    res.json({ artifact });
  } catch (err) {
    console.error("Get artifact error:", err);
    res.status(500).json({ error: "Failed to load artifact." });
  }
});

router.post("/:id/view", async (req, res) => {
  try {
    const artifact = await incrementArtifactViews(req.params.id);
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found." });
    }
    res.json({ artifact });
  } catch (err) {
    console.error("Track view error:", err);
    res.status(500).json({ error: "Failed to record view." });
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, civilization, period, description } = req.body || {};
    if (!name || !civilization || !period || !description) {
      return res.status(400).json({
        error: "Name, civilization, period, and description are required.",
      });
    }

    const facts = Array.isArray(req.body.historicalFacts)
      ? req.body.historicalFacts.filter(Boolean)
      : typeof req.body.historicalFacts === "string"
      ? req.body.historicalFacts
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
      : [];

    const artifact = await createArtifact({
      ...req.body,
      historicalFacts: facts,
      audioScript: req.body.audioScript || description,
    });

    res.status(201).json({ artifact });
  } catch (err) {
    console.error("Create artifact error:", err);
    res.status(500).json({ error: "Failed to create artifact." });
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (typeof updates.historicalFacts === "string") {
      updates.historicalFacts = updates.historicalFacts
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    }

    const artifact = await updateArtifact(req.params.id, updates);
    if (!artifact) {
      return res.status(404).json({ error: "Artifact not found." });
    }
    res.json({ artifact });
  } catch (err) {
    console.error("Update artifact error:", err);
    res.status(500).json({ error: "Failed to update artifact." });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await deleteArtifact(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Artifact not found." });
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete artifact error:", err);
    res.status(500).json({ error: "Failed to delete artifact." });
  }
});

export default router;
