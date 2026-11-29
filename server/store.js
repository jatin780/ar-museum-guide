import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Artifact } from "./models/Artifact.js";
import { User } from "./models/User.js";
import { DEFAULT_ARTIFACTS } from "./seedData.js";

const DATA_DIR = path.resolve(process.cwd(), "server/data");
const FALLBACK_FILE = path.join(DATA_DIR, "local-store.json");

let storageMode = "local-json-fallback";

function isMongoReady() {
  return storageMode === "mongodb" && mongoose.connection.readyState === 1;
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  return {
    ...plain,
    id: String(plain._id || plain.id),
    _id: String(plain._id || plain.id),
  };
}

function sanitizeUser(user) {
  if (!user) return null;
  const u = normalizeDoc(user);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    favorites: Array.isArray(u.favorites) ? u.favorites : [],
    createdAt: u.createdAt,
  };
}

function readFallbackStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(FALLBACK_FILE)) {
    const adminPasswordHash = bcrypt.hashSync(
      process.env.ADMIN_PASSWORD || "Admin@123",
      10
    );
    const now = new Date().toISOString();
    const initial = {
      artifacts: DEFAULT_ARTIFACTS.map((item, idx) => ({
        ...item,
        _id: `artifact-${idx + 1}`,
        viewsCount: 0,
        createdAt: now,
        updatedAt: now,
      })),
      users: [
        {
          _id: "user-admin-1",
          name: "Museum Curator",
          email: (process.env.ADMIN_EMAIL || "admin@armuseum.local").toLowerCase(),
          passwordHash: adminPasswordHash,
          role: "admin",
          favorites: [],
          createdAt: now,
          updatedAt: now,
        },
      ],
    };
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf8"));
}

function writeFallbackStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
}

async function seedMongoIfNeeded() {
  const artifactCount = await Artifact.countDocuments();
  if (artifactCount === 0) {
    await Artifact.insertMany(DEFAULT_ARTIFACTS);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@armuseum.local").toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || "Admin@123",
      10
    );
    await User.create({
      name: "Museum Curator",
      email: adminEmail,
      passwordHash,
      role: "admin",
      favorites: [],
    });
  }
}

export async function initDatabase() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ar-museum-guide";

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    storageMode = "mongodb";
    await seedMongoIfNeeded();
    console.log("Connected to MongoDB:", mongoose.connection.name);
  } catch (err) {
    storageMode = "local-json-fallback";
    readFallbackStore();
    console.warn(
      `MongoDB not reachable (${err.message}). Running with local JSON store fallback (${FALLBACK_FILE}).`
    );
  }
}

export function getStorageStatus() {
  return {
    storage: isMongoReady() ? "mongodb" : "local-json-fallback",
    mongoConnected: isMongoReady(),
  };
}

export async function listArtifacts({ search = "", civilization = "All" } = {}) {
  const queryText = String(search).trim().toLowerCase();
  const civ = String(civilization).trim();

  if (isMongoReady()) {
    const filter = {};
    if (civ && civ !== "All") {
      filter.civilization = civ;
    }
    if (queryText) {
      filter.$or = [
        { name: { $regex: queryText, $options: "i" } },
        { civilization: { $regex: queryText, $options: "i" } },
        { origin: { $regex: queryText, $options: "i" } },
        { material: { $regex: queryText, $options: "i" } },
      ];
    }
    const docs = await Artifact.find(filter).sort({ createdAt: 1 });
    return docs.map(normalizeDoc);
  }

  const store = readFallbackStore();
  return store.artifacts
    .filter((item) => {
      const matchesCiv = !civ || civ === "All" || item.civilization === civ;
      const matchesQuery =
        !queryText ||
        item.name.toLowerCase().includes(queryText) ||
        item.civilization.toLowerCase().includes(queryText) ||
        (item.origin || "").toLowerCase().includes(queryText) ||
        (item.material || "").toLowerCase().includes(queryText);
      return matchesCiv && matchesQuery;
    })
    .map(normalizeDoc);
}

export async function getArtifactById(id) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await Artifact.findById(id);
    return normalizeDoc(doc);
  }
  const store = readFallbackStore();
  const found = store.artifacts.find((a) => String(a._id) === String(id));
  return normalizeDoc(found);
}

export async function createArtifact(payload) {
  if (isMongoReady()) {
    const doc = await Artifact.create(payload);
    return normalizeDoc(doc);
  }

  const store = readFallbackStore();
  const now = new Date().toISOString();
  const created = {
    _id: `artifact-${crypto.randomUUID().slice(0, 8)}`,
    name: payload.name,
    civilization: payload.civilization,
    period: payload.period,
    origin: payload.origin || "Unknown",
    material: payload.material || "Stone & Metal",
    dimensions: payload.dimensions || "Standard Exhibit",
    gallery: payload.gallery || "Main Exhibition Hall",
    icon: payload.icon || "🏺",
    modelType: payload.modelType || "vase",
    targetIndex: Number(payload.targetIndex || 0),
    description: payload.description,
    historicalFacts: Array.isArray(payload.historicalFacts)
      ? payload.historicalFacts
      : [],
    audioScript: payload.audioScript || payload.description,
    viewsCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  store.artifacts.push(created);
  writeFallbackStore(store);
  return normalizeDoc(created);
}

export async function updateArtifact(id, updates) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await Artifact.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    return normalizeDoc(doc);
  }

  const store = readFallbackStore();
  const index = store.artifacts.findIndex((a) => String(a._id) === String(id));
  if (index === -1) return null;

  store.artifacts[index] = {
    ...store.artifacts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeFallbackStore(store);
  return normalizeDoc(store.artifacts[index]);
}

export async function deleteArtifact(id) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return false;
    const deleted = await Artifact.findByIdAndDelete(id);
    return Boolean(deleted);
  }

  const store = readFallbackStore();
  const before = store.artifacts.length;
  store.artifacts = store.artifacts.filter((a) => String(a._id) !== String(id));
  if (store.artifacts.length === before) return false;
  writeFallbackStore(store);
  return true;
}

export async function incrementArtifactViews(id) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await Artifact.findByIdAndUpdate(
      id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );
    return normalizeDoc(doc);
  }

  const store = readFallbackStore();
  const item = store.artifacts.find((a) => String(a._id) === String(id));
  if (!item) return null;
  item.viewsCount = (item.viewsCount || 0) + 1;
  writeFallbackStore(store);
  return normalizeDoc(item);
}

export async function findUserByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  if (isMongoReady()) {
    const doc = await User.findOne({ email: normalized });
    return normalizeDoc(doc);
  }
  const store = readFallbackStore();
  const user = store.users.find((u) => u.email === normalized);
  return normalizeDoc(user);
}

export async function findUserById(id) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await User.findById(id);
    return sanitizeUser(doc);
  }
  const store = readFallbackStore();
  const user = store.users.find((u) => String(u._id) === String(id));
  return sanitizeUser(user);
}

export async function createUser({ name, email, passwordHash, role = "visitor" }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  if (isMongoReady()) {
    const doc = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      favorites: [],
    });
    return sanitizeUser(doc);
  }

  const store = readFallbackStore();
  const now = new Date().toISOString();
  const user = {
    _id: `user-${crypto.randomUUID().slice(0, 8)}`,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    favorites: [],
    createdAt: now,
    updatedAt: now,
  };
  store.users.push(user);
  writeFallbackStore(store);
  return sanitizeUser(user);
}

export async function toggleUserFavorite(userId, artifactId) {
  const targetId = String(artifactId);
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(userId)) return null;
    const user = await User.findById(userId);
    if (!user) return null;
    const exists = user.favorites.includes(targetId);
    user.favorites = exists
      ? user.favorites.filter((fid) => fid !== targetId)
      : [...user.favorites, targetId];
    await user.save();
    return sanitizeUser(user);
  }

  const store = readFallbackStore();
  const user = store.users.find((u) => String(u._id) === String(userId));
  if (!user) return null;
  const favs = Array.isArray(user.favorites) ? user.favorites : [];
  user.favorites = favs.includes(targetId)
    ? favs.filter((fid) => fid !== targetId)
    : [...favs, targetId];
  user.updatedAt = new Date().toISOString();
  writeFallbackStore(store);
  return sanitizeUser(user);
}

export async function getAdminStats() {
  if (isMongoReady()) {
    const [totalArtifacts, totalUsers, artifacts] = await Promise.all([
      Artifact.countDocuments(),
      User.countDocuments(),
      Artifact.find({}).select("civilization viewsCount name"),
    ]);
    const totalViews = artifacts.reduce((sum, a) => sum + (a.viewsCount || 0), 0);
    const civilizations = new Set(artifacts.map((a) => a.civilization)).size;
    return { totalArtifacts, totalUsers, totalViews, civilizations };
  }

  const store = readFallbackStore();
  const totalArtifacts = store.artifacts.length;
  const totalUsers = store.users.length;
  const totalViews = store.artifacts.reduce((sum, a) => sum + (a.viewsCount || 0), 0);
  const civilizations = new Set(store.artifacts.map((a) => a.civilization)).size;
  return { totalArtifacts, totalUsers, totalViews, civilizations };
}

export { sanitizeUser };
