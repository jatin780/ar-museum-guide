import { useEffect, useState } from "react";
import { Bookmark, Box, Camera, MapPin, Ruler, Sparkles, Volume2, Square } from "lucide-react";

function ArtifactDetailModal({
  artifact,
  isFavorite,
  onToggleFavorite,
  onClose,
  onOpenViewer,
  onOpenScanner,
}) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [artifact?.id]);

  if (!artifact) return null;

  const speechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const handleToggleAudio = () => {
    if (!speechSupported) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      artifact.audioScript || artifact.description
    );
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="artifact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-artifact-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close details"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="modal-header-row">
          <div className="modal-icon">{artifact.icon}</div>
          <div>
            <span className="modal-civ-badge">
              {artifact.civilization} • {artifact.period}
            </span>
            <h2 id="modal-artifact-title">{artifact.name}</h2>
          </div>
        </div>

        <div className="modal-specs-grid">
          <div>
            <MapPin size={15} />
            <span>
              <small>Origin</small>
              <strong>{artifact.origin || "Museum Archive"}</strong>
            </span>
          </div>
          <div>
            <Sparkles size={15} />
            <span>
              <small>Material</small>
              <strong>{artifact.material || "Stone & Metal"}</strong>
            </span>
          </div>
          <div>
            <Ruler size={15} />
            <span>
              <small>Dimensions</small>
              <strong>{artifact.dimensions || "Standard Exhibit"}</strong>
            </span>
          </div>
          <div>
            <Box size={15} />
            <span>
              <small>Gallery</small>
              <strong>{artifact.gallery || "Main Hall"}</strong>
            </span>
          </div>
        </div>

        <p className="modal-description">{artifact.description}</p>

        {Array.isArray(artifact.historicalFacts) &&
          artifact.historicalFacts.length > 0 && (
            <div className="modal-facts">
              <h4>Key Historical Facts</h4>
              <ul>
                {artifact.historicalFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </div>
          )}

        <div className="modal-actions-row">
          <button
            type="button"
            className="modal-cta"
            onClick={() => onOpenViewer(artifact)}
          >
            <Box size={16} /> Explore 3D Viewer
          </button>

          <button
            type="button"
            className="modal-secondary-btn"
            onClick={() => onOpenScanner(artifact)}
          >
            <Camera size={16} /> View in AR
          </button>

          {speechSupported && (
            <button
              type="button"
              className="modal-secondary-btn"
              onClick={handleToggleAudio}
            >
              {speaking ? <Square size={15} /> : <Volume2 size={16} />}
              {speaking ? "Stop Audio" : "Audio Guide"}
            </button>
          )}

          <button
            type="button"
            className={`modal-secondary-btn${isFavorite ? " is-favorited" : ""}`}
            onClick={() => onToggleFavorite(artifact)}
          >
            <Bookmark size={16} />
            {isFavorite ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ArtifactDetailModal;
