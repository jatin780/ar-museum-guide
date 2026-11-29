import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Pause, Play } from "lucide-react";
import { createArtifactModel, disposeObject3D } from "./utils/artifactModels";

function ArtifactViewer({
  artifact,
  artifacts = [],
  onSelectArtifact,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const modelHolderRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const autoRotateRef = useRef(true);
  const [autoRotate, setAutoRotate] = useState(true);

  const modelType = artifact?.modelType || "vase";

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialWidth = container.clientWidth || 1;
    const initialHeight = container.clientHeight || 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#172019");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      initialWidth / initialHeight,
      0.1,
      100
    );
    camera.position.set(4, 3, 7);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(initialWidth, initialHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 12;
    controlsRef.current = controls;

    // Museum lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));

    const keyLight = new THREE.DirectionalLight(0xffd28a, 2.5);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bc4a2, 0.9);
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    // Museum pedestal floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4, 64),
      new THREE.MeshStandardMaterial({
        color: "#26352a",
        roughness: 0.8,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.42;
    floor.receiveShadow = true;
    scene.add(floor);

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);
    modelHolderRef.current = modelHolder;

    let animationId;

    function animate() {
      animationId = requestAnimationFrame(animate);
      if (autoRotateRef.current && modelHolderRef.current) {
        modelHolderRef.current.rotation.y += 0.005;
      }
      controls.update();
      renderer.render(scene, camera);
    }

    animate();

    function handleResize() {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
      modelHolderRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  useEffect(() => {
    const holder = modelHolderRef.current;
    if (!holder) return;

    while (holder.children.length > 0) {
      const child = holder.children[0];
      holder.remove(child);
      disposeObject3D(child);
    }

    const model = createArtifactModel(modelType, { scale: 1 });
    holder.rotation.y = 0;
    holder.add(model);
  }, [modelType]);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4, 3, 7);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="viewer-wrapper">
      <div className="viewer-toolbar">
        <div className="viewer-model-info">
          <span className="viewer-badge">
            {artifact?.icon || "🏺"} {artifact?.name || "Ancient Egyptian Vase"}
          </span>
          {artifact?.period && (
            <small>
              {artifact.civilization} • {artifact.period}
            </small>
          )}
        </div>

        <div className="viewer-controls">
          {artifacts.length > 0 && onSelectArtifact && (
            <select
              aria-label="Select 3D artifact model"
              value={artifact?.id || ""}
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
          )}

          <button
            type="button"
            className="viewer-tool-btn"
            onClick={() => setAutoRotate((prev) => !prev)}
          >
            {autoRotate ? <Pause size={15} /> : <Play size={15} />}
            {autoRotate ? "Pause Spin" : "Auto Spin"}
          </button>

          <button
            type="button"
            className="viewer-tool-btn"
            onClick={resetCamera}
          >
            <RotateCcw size={15} />
            Reset View
          </button>
        </div>
      </div>

      <div className="viewer-container">
        <div className="artifact-viewer" ref={mountRef} />
      </div>
    </div>
  );
}

export default ArtifactViewer;
