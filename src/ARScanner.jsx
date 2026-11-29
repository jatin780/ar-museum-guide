import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MindARThree } from "mind-ar/dist/mindar-image-three.prod.js";
import { Camera, CameraOff, CheckCircle2, ScanLine } from "lucide-react";
import { createArtifactModel, disposeObject3D } from "./utils/artifactModels";
import "./ARScanner.css";

function cleanupMindAR(mindar, stageEl) {
  if (!mindar) return;

  try {
    mindar.renderer?.setAnimationLoop(null);
  } catch (err) {
    console.error("Error clearing animation loop:", err);
  }

  try {
    if (mindar.controller) {
      mindar.controller.dispose();
    }
  } catch (err) {
    console.error("Error disposing MindAR controller:", err);
  }

  try {
    const stream = mindar.video?.srcObject;
    if (stream && typeof stream.getTracks === "function") {
      stream.getTracks().forEach((track) => track.stop());
    }
    mindar.video?.remove();
  } catch (err) {
    console.error("Error stopping camera stream:", err);
  }

  try {
    disposeObject3D(mindar.scene);
    mindar.renderer?.dispose();
  } catch (err) {
    console.error("Error disposing WebGL renderer:", err);
  }

  if (stageEl) {
    stageEl.innerHTML = "";
  }
}

function ARScanner({
  artifacts = [],
  selectedArtifact,
  onSelectArtifact,
}) {
  const containerRef = useRef(null);
  const mindarRef = useRef(null);
  const anchorGroupRef = useRef(null);
  const modelHolderRef = useRef(null);
  const mountedRef = useRef(true);
  const sessionRef = useRef(0);
  const [status, setStatus] = useState("ready");
  const [targetLocked, setTargetLocked] = useState(false);
  const [message, setMessage] = useState(
    "Ready to explore? Choose an artifact and start your camera."
  );

  const activeArtifact = selectedArtifact || artifacts[0] || {
    name: "Ancient Egyptian Vase",
    modelType: "vase",
    icon: "🏺",
  };

  useEffect(() => {
    const holder = modelHolderRef.current;
    if (!holder) return;

    while (holder.children.length > 0) {
      const child = holder.children[0];
      holder.remove(child);
      disposeObject3D(child);
    }

    const model = createArtifactModel(activeArtifact.modelType || "vase", {
      scale: 0.28,
    });
    holder.add(model);
  }, [activeArtifact.modelType]);

  const startAR = async () => {
    const stageEl = containerRef.current;
    if (!stageEl || mindarRef.current) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("error");
      setMessage(
        "Camera access is unavailable in this browser or context (requires HTTPS or localhost)."
      );
      return;
    }

    const sessionId = ++sessionRef.current;
    setStatus("starting");
    setTargetLocked(false);
    setMessage("Starting camera. Please allow camera access...");

    let mindar;

    try {
      stageEl.innerHTML = "";

      mindar = new MindARThree({
        container: stageEl,
        imageTargetSrc: "/museum-target.mind",
        maxTrack: 1,
        uiLoading: "no",
        uiScanning: "no",
        uiError: "no",
      });

      mindarRef.current = mindar;

      const { renderer, scene, camera } = mindar;
      const anchor = mindar.addAnchor(0);
      anchorGroupRef.current = anchor.group;

      anchor.onTargetFound = () => {
        if (mountedRef.current && sessionRef.current === sessionId) {
          setTargetLocked(true);
          setMessage(`Target locked! Viewing ${activeArtifact.name} in AR.`);
        }
      };

      anchor.onTargetLost = () => {
        if (mountedRef.current && sessionRef.current === sessionId) {
          setTargetLocked(false);
          setMessage(
            "Camera active! Point it towards your museum target image."
          );
        }
      };

      scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));

      const light = new THREE.DirectionalLight(0xffd28a, 3);
      light.position.set(1, 3, 2);
      scene.add(light);

      const modelHolder = new THREE.Group();
      const model = createArtifactModel(activeArtifact.modelType || "vase", {
        scale: 0.28,
      });
      modelHolder.add(model);
      anchor.group.add(modelHolder);
      modelHolderRef.current = modelHolder;

      await mindar.start();

      if (!mountedRef.current || sessionRef.current !== sessionId) {
        cleanupMindAR(mindar, stageEl);
        if (mindarRef.current === mindar) {
          mindarRef.current = null;
        }
        return;
      }

      setStatus("active");
      setMessage(
        "Camera active! Point it towards your museum target image."
      );

      renderer.setAnimationLoop(() => {
        if (modelHolderRef.current) {
          modelHolderRef.current.rotation.y += 0.01;
        }
        renderer.render(scene, camera);
      });
    } catch (error) {
      console.error("AR startup error:", error);

      if (mindarRef.current === mindar) {
        mindarRef.current = null;
      }
      anchorGroupRef.current = null;
      modelHolderRef.current = null;

      cleanupMindAR(mindar, stageEl);

      if (mountedRef.current && sessionRef.current === sessionId) {
        setStatus("error");
        setTargetLocked(false);
        setMessage(
          "Unable to start AR. Check camera permission and target file."
        );
      }
    }
  };

  const stopAR = () => {
    sessionRef.current += 1;
    const mindar = mindarRef.current;
    mindarRef.current = null;
    anchorGroupRef.current = null;
    modelHolderRef.current = null;

    cleanupMindAR(mindar, containerRef.current);

    setStatus("ready");
    setTargetLocked(false);
    setMessage("Scanner stopped. Start again whenever you're ready.");
  };

  useEffect(() => {
    mountedRef.current = true;
    const stageEl = containerRef.current;
    const currentSessions = sessionRef;

    return () => {
      mountedRef.current = false;
      currentSessions.current += 1;
      const mindar = mindarRef.current;
      mindarRef.current = null;
      anchorGroupRef.current = null;
      modelHolderRef.current = null;
      cleanupMindAR(mindar, stageEl);
    };
  }, []);

  return (
    <section className="ar-section" id="ar-scanner">
      <div className="ar-heading">
        <span className="tag">REAL AUGMENTED REALITY</span>
        <h2>
          Discover History Through <span>AR</span>
        </h2>
        <p>
          Select an artifact model, point your camera at the museum target, and
          inspect it in augmented reality.
        </p>
      </div>

      <div className="ar-card">
        <div className="ar-topbar">
          <div className={`ar-status${targetLocked ? " is-locked" : ""}`}>
            {targetLocked ? <CheckCircle2 size={18} /> : <ScanLine size={18} />}
            <span>
              {targetLocked
                ? "TARGET LOCKED"
                : status === "active"
                ? "CAMERA ACTIVE"
                : status === "starting"
                ? "STARTING CAMERA"
                : status === "error"
                ? "CAMERA ERROR"
                : "SCANNER READY"}
            </span>
          </div>

          {artifacts.length > 0 && onSelectArtifact && (
            <label className="ar-model-picker">
              <span>AR Model:</span>
              <select
                aria-label="Choose artifact model for AR"
                value={activeArtifact.id || ""}
                onChange={(e) => {
                  const chosen = artifacts.find((a) => a.id === e.target.value);
                  if (chosen) onSelectArtifact(chosen);
                }}
              >
                {artifacts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.icon} {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="ar-camera">
          <div className="ar-camera-stage" ref={containerRef} />
          {status !== "active" && (
            <div className="ar-placeholder">
              <Camera size={55} />
              <h3>AR Museum Scanner</h3>
              <p>
                Active model: <strong>{activeArtifact.name}</strong>
              </p>
            </div>
          )}
        </div>

        <p className={`ar-message${status === "error" ? " is-error" : ""}`}>
          {message}
        </p>

        <div className="ar-actions">
          <button
            type="button"
            className="ar-start"
            onClick={startAR}
            disabled={status === "starting" || status === "active"}
          >
            <Camera size={18} />
            Start AR Scanner
          </button>

          <button
            type="button"
            className="ar-stop"
            onClick={stopAR}
            disabled={status !== "active" && status !== "starting"}
          >
            <CameraOff size={18} />
            Stop Scanner
          </button>
        </div>

        <div className="ar-instructions">
          <h3>How to scan</h3>
          <ol>
            <li>Choose an artifact model from the selector above.</li>
            <li>Click Start AR Scanner and allow camera permission.</li>
            <li>Open or print the compiled museum target image below.</li>
            <li>Point your camera at the target image to lock the 3D artifact.</li>
          </ol>
          <a
            className="ar-target-link"
            href="/museum-target.png"
            target="_blank"
            rel="noreferrer"
          >
            Open / Download Museum Target Image
          </a>
        </div>
      </div>
    </section>
  );
}

export default ARScanner;
