# AR Museum Guide

A full-stack college major project that brings museum artifacts to life using **React**, **Three.js**, **MindAR** augmented reality, **Web Speech API** audio narration, and an **Express + MongoDB** curator backend.

---

## Features

| Module | Status |
|---|---|
| Homepage | ✅ Done |
| 3D Artifact Viewer (6 models, orbit controls, auto-spin) | ✅ Done |
| Real AR Scanner (MindAR + compiled .mind target) | ✅ Done |
| Artifact Information modal (specs, facts, origin) | ✅ Done |
| Audio Guide (Web Speech API, voice & speed picker) | ✅ Done |
| Login & Registration (JWT, bcrypt) | ✅ Done |
| MongoDB Backend (Express API, local JSON fallback) | ✅ Done |
| Admin Dashboard (CRUD, stats, model assignment) | ✅ Done |
| Final Deployment config (Render/Railway + Docker) | ✅ Done |

---

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env — set MONGO_URI (optional), JWT_SECRET, ADMIN_EMAIL / ADMIN_PASSWORD
```

> **Without MongoDB**: The server automatically falls back to `server/data/local-store.json`.
> The default admin account (`admin@armuseum.local` / `Admin@123`) is created on first boot.

### 3. Run (Development — two terminals)

**Terminal 1 — Vite frontend dev server:**
```bash
npm run dev
```
Opens at `http://localhost:5173` with hot-reload.

**Terminal 2 — Express API server:**
```bash
npm run server
```
Runs at `http://localhost:5000`. The Vite proxy forwards `/api/*` there automatically.

### 4. Build & Run for Production

```bash
npm run build        # Builds React → dist/
npm start            # Serves API + dist/ from Express on PORT (default 5000)
```

Then open `http://localhost:5000`.

---

## Admin Dashboard

1. Sign In via the top-right **Sign In** button.
2. Use credentials set in `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
3. The **Admin** nav link appears and reveals the full curator dashboard.

---

## AR Scanner — How to Use

1. Click **Start AR Scanner** and allow camera permission.
2. Open or print `public/museum-target.png` (also linked inside the scanner card).
3. Point your camera at the target — the 3D model overlays the image.
4. Switch between artifact models with the in-card dropdown.

> AR requires **HTTPS or localhost** due to browser `getUserMedia` policy.

---

## Project Structure

```
ar-museum-guide/
├── public/
│   ├── museum-target.mind    ← compiled MindAR image target
│   └── museum-target.png     ← printable target card
├── src/
│   ├── components/
│   │   ├── ArtifactDetailModal.jsx
│   │   ├── AudioGuide.jsx
│   │   ├── AuthModal.jsx
│   │   └── AdminDashboard.jsx
│   ├── services/
│   │   └── api.js            ← typed API client (fetch + JWT)
│   ├── utils/
│   │   └── artifactModels.js ← Six Three.js 3D models
│   ├── ARScanner.jsx
│   ├── ArtifactViewer.jsx
│   └── App.jsx
└── server/
    ├── models/
    │   ├── Artifact.js       ← Mongoose schema
    │   └── User.js
    ├── middleware/
    │   └── auth.js           ← JWT requireAuth / requireAdmin
    ├── routes/
    │   ├── artifactRoutes.js ← CRUD + view tracking
    │   └── authRoutes.js     ← register / login / favorites
    ├── store.js              ← MongoDB + JSON fallback dual store
    ├── seedData.js           ← 6 default artifacts + audio scripts
    └── index.js              ← Express entry point
```

---

## Deployment

### Render / Railway (recommended)

1. Push to GitHub.
2. Create a **Web Service** pointing to this repo.
3. Set build command: `npm install && npm run build`
4. Set start command: `npm start`
5. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### Docker

```bash
docker build -t ar-museum-guide .
docker run -p 5000:5000 --env-file .env ar-museum-guide
```

---

## Tech Stack

- **Frontend** — React 19, Vite 8, Three.js 0.150, MindAR 1.2, Lucide React, Web Speech API
- **Backend** — Express 5, Mongoose 9, bcryptjs, jsonwebtoken, dotenv, CORS
- **Database** — MongoDB (Atlas or local) with automatic local JSON fallback
- **AR Target** — MindAR compiled `.mind` v2 format (342 KB, 8 keyframes, 228 feature points)
