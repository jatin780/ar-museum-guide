import { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

function AudioGuide({
  artifacts = [],
  selectedArtifact,
  onSelectArtifact,
}) {
  const activeArtifact = selectedArtifact || artifacts[0];
  const [speechState, setSpeechState] = useState("idle"); // idle | playing | paused
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");

  const speechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!speechSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      const english = available.filter((v) => v.lang.startsWith("en"));
      const list = english.length > 0 ? english : available;
      setVoices(list);
      if (list.length > 0 && !selectedVoiceURI) {
        setSelectedVoiceURI(list[0].voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [speechSupported, selectedVoiceURI]);

  const stopSpeech = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeechState("idle");
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeArtifact?.id]);

  const scriptText =
    activeArtifact?.audioScript ||
    activeArtifact?.description ||
    "Select an artifact to listen to its curated museum narration.";

  const handlePlayPause = () => {
    if (!speechSupported) return;

    if (speechState === "playing") {
      window.speechSynthesis.pause();
      setSpeechState("paused");
      return;
    }

    if (speechState === "paused") {
      window.speechSynthesis.resume();
      setSpeechState("playing");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(scriptText);
    utterance.rate = rate;

    const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onstart = () => {
      setSpeechState("playing");
      setProgress(5);
    };

    utterance.onboundary = (event) => {
      if (scriptText.length > 0 && typeof event.charIndex === "number") {
        const pct = Math.min(
          100,
          Math.round(((event.charIndex + 1) / scriptText.length) * 100)
        );
        setProgress(pct);
      }
    };

    utterance.onend = () => {
      setSpeechState("idle");
      setProgress(100);
    };

    utterance.onerror = () => {
      setSpeechState("idle");
      setProgress(0);
    };

    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className="audio-guide-section" id="audio-guide">
      <div className="section-heading">
        <span>CURATED NARRATION</span>
        <h2>Interactive Audio Guide</h2>
        <p>
          Listen to guided historical commentary while inspecting artifacts in
          3D or Augmented Reality.
        </p>
      </div>

      <div className="audio-guide-card">
        <div className="audio-guide-header">
          <div className="audio-artifact-badge">
            <span className="audio-emoji">{activeArtifact?.icon || "🏺"}</span>
            <div>
              <small>
                {activeArtifact?.civilization} • {activeArtifact?.period}
              </small>
              <h3>{activeArtifact?.name || "Museum Artifact"}</h3>
            </div>
          </div>

          {artifacts.length > 0 && onSelectArtifact && (
            <select
              aria-label="Choose artifact for audio guide"
              value={activeArtifact?.id || ""}
              onChange={(e) => {
                stopSpeech();
                const found = artifacts.find((a) => a.id === e.target.value);
                if (found) onSelectArtifact(found);
              }}
            >
              {artifacts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.icon} {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <p className="audio-script-box">“{scriptText}”</p>

        <div className="audio-progress-track" aria-hidden="true">
          <div
            className="audio-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="audio-controls-row">
          <div className="audio-buttons">
            <button
              type="button"
              className="audio-primary-btn"
              onClick={handlePlayPause}
              disabled={!speechSupported}
            >
              {speechState === "playing" ? (
                <>
                  <Pause size={16} /> Pause Narration
                </>
              ) : speechState === "paused" ? (
                <>
                  <Play size={16} /> Resume
                </>
              ) : (
                <>
                  <Volume2 size={16} /> Listen to Audio Guide
                </>
              )}
            </button>

            <button
              type="button"
              className="audio-secondary-btn"
              onClick={stopSpeech}
              disabled={speechState === "idle"}
            >
              <Square size={15} /> Stop
            </button>
          </div>

          <div className="audio-settings">
            <label>
              <span>Speed</span>
              <select
                aria-label="Audio playback speed"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
              >
                <option value={0.85}>0.85×</option>
                <option value={1}>1.0×</option>
                <option value={1.25}>1.25×</option>
              </select>
            </label>

            {voices.length > 0 && (
              <label>
                <span>Voice</span>
                <select
                  aria-label="Narration voice"
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                >
                  {voices.slice(0, 6).map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        {!speechSupported && (
          <p className="audio-fallback-note">
            Speech synthesis is not supported in this browser; you can read the
            full curator transcript above.
          </p>
        )}
      </div>
    </section>
  );
}

export default AudioGuide;
