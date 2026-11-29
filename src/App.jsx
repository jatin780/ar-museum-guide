import { useCallback, useEffect, useMemo, useState } from "react";
import ArtifactViewer from "./ArtifactViewer";
import ARScanner from "./ARScanner";
import AudioGuide from "./components/AudioGuide";
import ArtifactDetailModal from "./components/ArtifactDetailModal";
import AuthModal from "./components/AuthModal";
import AdminDashboard from "./components/AdminDashboard";
import {
  fetchArtifacts,
  fetchCurrentUser,
  fetchHealth,
  getStoredToken,
  setStoredToken,
  toggleFavoriteArtifact,
  trackArtifactView,
} from "./services/api";
import { DEFAULT_ARTIFACTS } from "../server/seedData";
import "./App.css";

const FALLBACK_ARTIFACTS = DEFAULT_ARTIFACTS.map((item, idx) => ({
  ...item,
  id: `fallback-${idx + 1}`,
  viewsCount: 0,
}));

function App() {
  const [artifacts, setArtifacts] = useState(FALLBACK_ARTIFACTS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedArtifact, setSelectedArtifact] = useState(null);
  const [activeArtifactId, setActiveArtifactId] = useState("fallback-1");
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [storageStatus, setStorageStatus] = useState(null);

  const loadCatalog = useCallback(async () => {
    try {
      const [catalogData, healthData] = await Promise.all([
        fetchArtifacts(),
        fetchHealth().catch(() => null),
      ]);
      if (Array.isArray(catalogData.artifacts) && catalogData.artifacts.length > 0) {
        setArtifacts(catalogData.artifacts);
        setActiveArtifactId((prev) =>
          catalogData.artifacts.some((a) => a.id === prev)
            ? prev
            : catalogData.artifacts[0].id
        );
      }
      if (healthData) {
        setStorageStatus(healthData);
      }
    } catch {
      // Retain fallback artifacts when API server is offline
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  useEffect(() => {
    if (!getStoredToken()) return;
    fetchCurrentUser()
      .then((res) => setUser(res.user))
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      });
  }, []);

  useEffect(() => {
    if (!selectedArtifact && !authModalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedArtifact(null);
        setAuthModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedArtifact, authModalOpen]);

  const activeArtifact = useMemo(
    () => artifacts.find((a) => a.id === activeArtifactId) || artifacts[0],
    [artifacts, activeArtifactId]
  );

  const civilizations = useMemo(() => {
    const unique = Array.from(new Set(artifacts.map((a) => a.civilization)));
    const base = ["All", ...unique];
    if (user) base.push("Saved");
    return base;
  }, [artifacts, user]);

  const filteredArtifacts = artifacts.filter((artifact) => {
    const q = search.toLowerCase();
    const matchesSearch =
      artifact.name.toLowerCase().includes(q) ||
      artifact.civilization.toLowerCase().includes(q) ||
      (artifact.origin || "").toLowerCase().includes(q) ||
      (artifact.material || "").toLowerCase().includes(q);

    const matchesFilter =
      filter === "All"
        ? true
        : filter === "Saved"
        ? Boolean(user?.favorites?.includes(artifact.id))
        : artifact.civilization === filter;

    return matchesSearch && matchesFilter;
  });

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleInspectArtifact = async (artifact) => {
    setSelectedArtifact(artifact);
    setActiveArtifactId(artifact.id);
    try {
      const data = await trackArtifactView(artifact.id);
      if (data?.artifact) {
        setArtifacts((prev) =>
          prev.map((item) => (item.id === data.artifact.id ? data.artifact : item))
        );
        setSelectedArtifact(data.artifact);
      }
    } catch {
      // Ignore view-tracking errors if API is offline
    }
  };

  const handleToggleFavorite = async (artifact) => {
    if (!user) {
      setSelectedArtifact(null);
      setAuthMode("login");
      setAuthModalOpen(true);
      return;
    }

    try {
      const res = await toggleFavoriteArtifact(artifact.id);
      setUser(res.user);
    } catch {
      // ignore temporary errors
    }
  };

  const handleSignOut = () => {
    setStoredToken(null);
    setUser(null);
    if (filter === "Saved") {
      setFilter("All");
    }
  };

  return (
    <div className="museum-app">
      <nav className="navbar">
        <a className="logo" href="#home">
          🏛️ AR MUSEUM
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore</a>
          <a href="#scanner">AR Scanner</a>
          <a href="#viewer">3D Viewer</a>
          <a href="#audio-guide">Audio Guide</a>
          {user?.role === "admin" && <a href="#admin">Admin</a>}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="nav-user-chip">
              <span>
                {user.name}
                {user.role === "admin" ? " (Admin)" : ""}
              </span>
              <button
                type="button"
                className="nav-ghost-btn"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="nav-ghost-btn"
              onClick={() => {
                setAuthMode("login");
                setAuthModalOpen(true);
              }}
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            className="nav-button"
            onClick={() => scrollTo("scanner")}
          >
            Explore in AR
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-tag">
              DISCOVER HISTORY IN A NEW DIMENSION
            </span>

            <h1>
              Explore The Past
              <br />
              <span>Through Augmented Reality</span>
            </h1>

            <p>
              Experience ancient civilizations, historical artifacts and
              cultural heritage through interactive 3D models, curated audio
              narration, and augmented reality technology.
            </p>

            <div className="hero-buttons">
              <button type="button" onClick={() => scrollTo("explore")}>
                Explore Museum →
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => scrollTo("scanner")}
              >
                Open AR Scanner
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <h2>{String(artifacts.length).padStart(2, "0")}+</h2>
                <p>Artifacts</p>
              </div>
              <div>
                <h2>
                  {String(
                    new Set(artifacts.map((a) => a.civilization)).size
                  ).padStart(2, "0")}
                </h2>
                <p>Civilizations</p>
              </div>
              <div>
                <h2>3D + AR</h2>
                <p>Experience</p>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-art-circle">🏺</div>
            <span>ANCIENT HERITAGE</span>
          </div>
        </section>

        <section className="features">
          <div>
            <span>📱</span>
            <h3>AR Experience</h3>
            <p>Project artifacts onto museum target cards in real time.</p>
          </div>

          <div>
            <span>🗿</span>
            <h3>3D Museum</h3>
            <p>Rotate and inspect 3D models for every civilization.</p>
          </div>

          <div>
            <span>🎧</span>
            <h3>Audio Guide</h3>
            <p>Listen to curated spoken history for each exhibit.</p>
          </div>
        </section>

        <section className="explore-section" id="explore">
          <div className="section-heading">
            <span>OUR COLLECTION</span>
            <h2>Explore Ancient Artifacts</h2>
            <p>
              Discover historical objects from different civilizations around
              the world.
            </p>
          </div>

          <input
            className="search-box"
            type="text"
            placeholder="Search artifacts, civilizations, origin, or material..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="filter-buttons">
            {civilizations.map((category) => (
              <button
                type="button"
                key={category}
                className={filter === category ? "active" : ""}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="artifact-grid">
            {filteredArtifacts.map((artifact) => {
              const isSaved = Boolean(user?.favorites?.includes(artifact.id));
              return (
                <div className="artifact-card" key={artifact.id}>
                  <div className="artifact-image">
                    <span>{artifact.icon}</span>
                    {isSaved && <em className="saved-pill">★ Saved</em>}
                  </div>

                  <div className="artifact-info">
                    <span>
                      {artifact.civilization} • {artifact.period}
                    </span>
                    <h3>{artifact.name}</h3>
                    <p>{artifact.origin || artifact.gallery}</p>

                    <div className="artifact-card-actions">
                      <button
                        type="button"
                        onClick={() => handleInspectArtifact(artifact)}
                      >
                        View Details →
                      </button>

                      <button
                        type="button"
                        className="card-3d-btn"
                        onClick={() => {
                          setActiveArtifactId(artifact.id);
                          scrollTo("viewer");
                        }}
                      >
                        3D View
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredArtifacts.length === 0 && (
            <p className="empty-message">
              No artifacts found. Try another search or filter.
            </p>
          )}
        </section>

        <section className="scanner-section" id="scanner">
          <div className="section-heading">
            <span>INTERACTIVE EXPERIENCE</span>
            <h2>Augmented Reality Scanner</h2>
            <p>
              Scan a compatible museum image target to discover historical
              artifacts in augmented reality.
            </p>
          </div>

          <div className="scanner-container">
            <ARScanner
              artifacts={artifacts}
              selectedArtifact={activeArtifact}
              onSelectArtifact={(item) => setActiveArtifactId(item.id)}
            />
          </div>
        </section>

        <section className="viewer-section" id="viewer">
          <div className="section-heading">
            <span>3D INTERACTIVE EXPERIENCE</span>
            <h2>Explore in Three Dimensions</h2>
            <p>
              Rotate, zoom, and switch between historical artifacts in the
              interactive 3D viewer.
            </p>
          </div>

          <ArtifactViewer
            artifact={activeArtifact}
            artifacts={artifacts}
            onSelectArtifact={(item) => setActiveArtifactId(item.id)}
          />
        </section>

        <AudioGuide
          artifacts={artifacts}
          selectedArtifact={activeArtifact}
          onSelectArtifact={(item) => setActiveArtifactId(item.id)}
        />

        {user?.role === "admin" && (
          <AdminDashboard
            artifacts={artifacts}
            storageStatus={storageStatus}
            onArtifactsChanged={loadCatalog}
          />
        )}

        <section className="about-section" id="about">
          <div className="section-heading">
            <span>ABOUT THE PROJECT</span>
            <h2>Preserving History Through Technology</h2>
          </div>

          <p>
            AR Museum Explorer is a full-stack augmented reality museum guide
            combining React, Three.js, MindAR, Web Speech audio narration, and
            an Express + MongoDB curator backend. Visitors can explore
            artifacts, listen to guided commentary, save favorites, and manage
            exhibits from the admin dashboard.
          </p>

          <div className="technology-list">
            <span>React.js</span>
            <span>Vite</span>
            <span>Three.js</span>
            <span>MindAR</span>
            <span>Web Speech API</span>
            <span>Express.js</span>
            <span>MongoDB</span>
          </div>
        </section>
      </main>

      <footer className="museum-footer">
        <h2>🏛️ AR MUSEUM EXPLORER</h2>
        <p>Preserving history through Augmented Reality.</p>
        <small>College Major Project | 2026</small>
      </footer>

      <ArtifactDetailModal
        artifact={selectedArtifact}
        isFavorite={Boolean(
          selectedArtifact && user?.favorites?.includes(selectedArtifact.id)
        )}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedArtifact(null)}
        onOpenViewer={(artifact) => {
          setActiveArtifactId(artifact.id);
          setSelectedArtifact(null);
          scrollTo("viewer");
        }}
        onOpenScanner={(artifact) => {
          setActiveArtifactId(artifact.id);
          setSelectedArtifact(null);
          scrollTo("scanner");
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
      />
    </div>
  );
}

export default App;
