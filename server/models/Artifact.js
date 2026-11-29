import mongoose from "mongoose";

const artifactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    civilization: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    origin: { type: String, default: "Unknown", trim: true },
    material: { type: String, default: "Stone & Metal", trim: true },
    dimensions: { type: String, default: "Standard Exhibit", trim: true },
    gallery: { type: String, default: "Main Exhibition Hall", trim: true },
    icon: { type: String, default: "🏺" },
    modelType: {
      type: String,
      enum: ["vase", "column", "helmet", "pot", "coin", "obelisk"],
      default: "vase",
    },
    targetIndex: { type: Number, default: 0 },
    description: { type: String, required: true, trim: true },
    historicalFacts: { type: [String], default: [] },
    audioScript: { type: String, default: "" },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Artifact =
  mongoose.models.Artifact || mongoose.model("Artifact", artifactSchema);
