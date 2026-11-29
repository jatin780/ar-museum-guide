import { useCallback, useEffect, useState } from "react";
import {
  Database,
  Edit3,
  PlusCircle,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  createArtifact,
  deleteArtifact,
  fetchAdminStats,
  updateArtifact,
} from "../services/api";

const EMPTY_FORM = {
  name: "",
  civilization: "Egyptian",
  period: "",
  origin: "",
  material: "",
  dimensions: "",
  gallery: "",
  icon: "🏺",
  modelType: "vase",
  description: "",
  historicalFacts: "",
  audioScript: "",
};

function AdminDashboard({
  artifacts = [],
  storageStatus,
  onArtifactsChanged,
}) {
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchAdminStats();
      setStats(data.stats);
    } catch {
      // ignore if stats fail temporarily
    }
  }, []);

  const artifactsLen = artifacts.length;
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadStats(); }, [loadStats, artifactsLen]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEdit = (artifact) => {
    setEditingId(artifact.id);
    setForm({
      name: artifact.name || "",
      civilization: artifact.civilization || "Egyptian",
      period: artifact.period || "",
      origin: artifact.origin || "",
      material: artifact.material || "",
      dimensions: artifact.dimensions || "",
      gallery: artifact.gallery || "",
      icon: artifact.icon || "🏺",
      modelType: artifact.modelType || "vase",
      description: artifact.description || "",
      historicalFacts: Array.isArray(artifact.historicalFacts)
        ? artifact.historicalFacts.join("\n")
        : "",
      audioScript: artifact.audioScript || "",
    });
    setFeedback("");
    setError("");
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");

    try {
      if (editingId) {
        await updateArtifact(editingId, form);
        setFeedback(`Updated "${form.name}" successfully.`);
      } else {
        await createArtifact(form);
        setFeedback(`Added "${form.name}" to the museum catalog.`);
      }
      resetForm();
      await onArtifactsChanged();
      await loadStats();
    } catch (err) {
      setError(err.message || "Failed to save artifact.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (artifact) => {
    setError("");
    setFeedback("");
    try {
      await deleteArtifact(artifact.id);
      if (editingId === artifact.id) {
        resetForm();
      }
      setFeedback(`Removed "${artifact.name}".`);
      await onArtifactsChanged();
      await loadStats();
    } catch (err) {
      setError(err.message || "Failed to delete artifact.");
    }
  };

  return (
    <section className="admin-section" id="admin">
      <div className="section-heading">
        <span>CURATOR CONTROL PANEL</span>
        <h2>Admin Dashboard</h2>
        <p>
          Manage museum exhibits, 3D model assignments, audio transcripts, and
          database records.
        </p>
      </div>

      <div className="admin-status-bar">
        <span className="admin-pill">
          <ShieldCheck size={16} /> Signed in as Curator Admin
        </span>
        <span className="admin-pill">
          <Database size={16} /> Storage:{" "}
          {storageStatus?.mongoConnected
            ? "MongoDB Connected"
            : "Local JSON Fallback (connect MONGO_URI for MongoDB)"}
        </span>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <h3>{stats?.totalArtifacts ?? artifacts.length}</h3>
          <p>Catalog Artifacts</p>
        </div>
        <div className="admin-stat-card">
          <h3>{stats?.civilizations ?? 4}</h3>
          <p>Civilizations</p>
        </div>
        <div className="admin-stat-card">
          <h3>{stats?.totalUsers ?? 1}</h3>
          <p>Registered Users</p>
        </div>
        <div className="admin-stat-card">
          <h3>{stats?.totalViews ?? 0}</h3>
          <p>Exhibit Views</p>
        </div>
      </div>

      <div className="admin-workspace">
        <form className="admin-form-card" onSubmit={handleSubmit}>
          <h3>
            <PlusCircle size={18} />{" "}
            {editingId ? "Edit Artifact" : "Add New Artifact"}
          </h3>

          <div className="admin-form-grid">
            <label>
              <span>Artifact Name *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
                placeholder="e.g. Bronze Shield"
              />
            </label>

            <label>
              <span>Civilization *</span>
              <select
                value={form.civilization}
                onChange={(e) =>
                  handleFieldChange("civilization", e.target.value)
                }
              >
                <option value="Egyptian">Egyptian</option>
                <option value="Greek">Greek</option>
                <option value="Roman">Roman</option>
                <option value="Indian">Indian</option>
              </select>
            </label>

            <label>
              <span>Historical Period *</span>
              <input
                type="text"
                required
                value={form.period}
                onChange={(e) => handleFieldChange("period", e.target.value)}
                placeholder="e.g. 400 BC"
              />
            </label>

            <label>
              <span>3D & AR Model Type</span>
              <select
                value={form.modelType}
                onChange={(e) => handleFieldChange("modelType", e.target.value)}
              >
                <option value="vase">Ceremonial Vase</option>
                <option value="column">Classical Column</option>
                <option value="helmet">Legionary Helmet</option>
                <option value="pot">Heritage Clay Pot</option>
                <option value="coin">Ancient Gold Coin</option>
                <option value="obelisk">Granite Obelisk</option>
              </select>
            </label>

            <label>
              <span>Origin</span>
              <input
                type="text"
                value={form.origin}
                onChange={(e) => handleFieldChange("origin", e.target.value)}
                placeholder="e.g. Alexandria, Egypt"
              />
            </label>

            <label>
              <span>Material</span>
              <input
                type="text"
                value={form.material}
                onChange={(e) => handleFieldChange("material", e.target.value)}
                placeholder="e.g. Cast Bronze"
              />
            </label>

            <label>
              <span>Dimensions</span>
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) =>
                  handleFieldChange("dimensions", e.target.value)
                }
                placeholder="e.g. 40 cm × 22 cm"
              />
            </label>

            <label>
              <span>Gallery Hall</span>
              <input
                type="text"
                value={form.gallery}
                onChange={(e) => handleFieldChange("gallery", e.target.value)}
                placeholder="e.g. Hall A — Nile Valley"
              />
            </label>
          </div>

          <label>
            <span>Icon Emoji</span>
            <input
              type="text"
              value={form.icon}
              onChange={(e) => handleFieldChange("icon", e.target.value)}
              placeholder="🏺"
            />
          </label>

          <label>
            <span>Description *</span>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => handleFieldChange("description", e.target.value)}
              placeholder="Detailed curator overview..."
            />
          </label>

          <label>
            <span>Historical Facts (one per line)</span>
            <textarea
              rows={3}
              value={form.historicalFacts}
              onChange={(e) =>
                handleFieldChange("historicalFacts", e.target.value)
              }
              placeholder="Fact 1&#10;Fact 2"
            />
          </label>

          <label>
            <span>Audio Guide Narration Script</span>
            <textarea
              rows={3}
              value={form.audioScript}
              onChange={(e) => handleFieldChange("audioScript", e.target.value)}
              placeholder="Spoken narration text for the audio guide..."
            />
          </label>

          {error && <p className="admin-error">{error}</p>}
          {feedback && <p className="admin-feedback">{feedback}</p>}

          <div className="admin-form-actions">
            <button type="submit" className="admin-save-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Artifact"
                : "Create Artifact"}
            </button>

            {editingId && (
              <button
                type="button"
                className="admin-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="admin-table-card">
          <h3>Exhibit Inventory ({artifacts.length})</h3>
          <div className="admin-list">
            {artifacts.map((artifact) => (
              <div className="admin-row" key={artifact.id}>
                <div className="admin-row-info">
                  <span className="admin-row-icon">{artifact.icon}</span>
                  <div>
                    <strong>{artifact.name}</strong>
                    <small>
                      {artifact.civilization} • {artifact.period} • Model:{" "}
                      {artifact.modelType || "vase"} • Views:{" "}
                      {artifact.viewsCount || 0}
                    </small>
                  </div>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    aria-label={`Edit ${artifact.name}`}
                    onClick={() => handleEdit(artifact)}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    className="is-danger"
                    aria-label={`Delete ${artifact.name}`}
                    onClick={() => handleDelete(artifact)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminDashboard;
