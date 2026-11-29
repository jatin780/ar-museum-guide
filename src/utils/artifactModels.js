import * as THREE from "three";

function addShadowToGroup(group) {
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function buildVase() {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.5, 0),
    new THREE.Vector2(0.65, 0.3),
    new THREE.Vector2(0.9, 0.9),
    new THREE.Vector2(1.0, 1.5),
    new THREE.Vector2(0.8, 2.0),
    new THREE.Vector2(0.45, 2.3),
    new THREE.Vector2(0.4, 2.6),
    new THREE.Vector2(0.55, 2.7),
    new THREE.Vector2(0.55, 2.8),
    new THREE.Vector2(0.35, 2.8),
  ];

  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(points, 48),
    new THREE.MeshStandardMaterial({
      color: "#a96e35",
      metalness: 0.72,
      roughness: 0.3,
    })
  );
  vase.position.y = -1.4;
  group.add(vase);

  const ringMat = new THREE.MeshStandardMaterial({
    color: "#e0b66d",
    metalness: 0.82,
    roughness: 0.24,
  });

  [0.1, 0.65, 1.25, 2.05, 2.65].forEach((height, i) => {
    const radius = [0.5, 0.72, 0.98, 0.52, 0.55][i];
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.035, 12, 48),
      ringMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height - 1.4;
    group.add(ring);
  });

  return group;
}

function buildColumn() {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({
    color: "#e4dfd3",
    roughness: 0.45,
    metalness: 0.1,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: "#c9a76b",
    roughness: 0.35,
    metalness: 0.55,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 1.4), marbleMat);
  plinth.position.y = -1.26;
  group.add(plinth);

  const baseTorus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 0.2, 32),
    accentMat
  );
  baseTorus.position.y = -1.02;
  group.add(baseTorus);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 2.0, 16),
    marbleMat
  );
  shaft.position.y = 0.08;
  group.add(shaft);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.44, 0.18, 32),
    accentMat
  );
  neck.position.y = 1.15;
  group.add(neck);

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 1.0), marbleMat);
  abacus.position.y = 1.32;
  group.add(abacus);

  [-0.48, 0.48].forEach((x) => {
    const scroll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 1.04, 24),
      marbleMat
    );
    scroll.rotation.x = Math.PI / 2;
    scroll.position.set(x, 1.18, 0);
    group.add(scroll);
  });

  return group;
}

function buildHelmet() {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: "#7f868d",
    metalness: 0.85,
    roughness: 0.28,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: "#d4af5a",
    metalness: 0.82,
    roughness: 0.25,
  });
  const crestMat = new THREE.MeshStandardMaterial({
    color: "#9a2626",
    roughness: 0.75,
    metalness: 0.05,
  });

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    ironMat
  );
  dome.position.y = -0.1;
  group.add(dome);

  const browBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.055, 12, 48),
    brassMat
  );
  browBand.rotation.x = Math.PI / 2;
  browBand.position.y = -0.05;
  group.add(browBand);

  const neckGuard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 1.02, 0.35, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    ironMat
  );
  neckGuard.material.side = THREE.DoubleSide;
  neckGuard.position.set(0, -0.28, -0.04);
  group.add(neckGuard);

  [-0.74, 0.74].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.42), ironMat);
    cheek.position.set(x, -0.42, 0.22);
    cheek.rotation.z = x > 0 ? 0.14 : -0.14;
    group.add(cheek);
  });

  const crestHolder = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.65), brassMat);
  crestHolder.position.y = 0.78;
  group.add(crestHolder);

  const crest = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.15, 14, 32, Math.PI * 0.92),
    crestMat
  );
  crest.rotation.y = Math.PI / 2;
  crest.position.y = 0.62;
  group.add(crest);

  return group;
}

function buildPot() {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.55, 0),
    new THREE.Vector2(1.02, 0.55),
    new THREE.Vector2(1.18, 1.15),
    new THREE.Vector2(0.95, 1.75),
    new THREE.Vector2(0.52, 2.1),
    new THREE.Vector2(0.68, 2.35),
    new THREE.Vector2(0.56, 2.35),
  ];

  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(points, 48),
    new THREE.MeshStandardMaterial({
      color: "#b4573b",
      roughness: 0.65,
      metalness: 0.15,
    })
  );
  pot.position.y = -1.35;
  group.add(pot);

  const ochreBandMat = new THREE.MeshStandardMaterial({
    color: "#e2b270",
    roughness: 0.5,
    metalness: 0.2,
  });

  [0.75, 1.15, 1.65].forEach((h, i) => {
    const r = [1.09, 1.19, 1.0][i];
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 10, 48), ochreBandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = h - 1.35;
    group.add(band);
  });

  return group;
}

function buildCoin() {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#e6b84c",
    metalness: 0.9,
    roughness: 0.22,
  });
  const reliefMat = new THREE.MeshStandardMaterial({
    color: "#f7d982",
    metalness: 0.88,
    roughness: 0.25,
  });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.18, 48), goldMat);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.06, 12, 48), reliefMat);
  rim.position.z = 0.07;
  group.add(rim);

  const rimBack = rim.clone();
  rimBack.position.z = -0.07;
  group.add(rimBack);

  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), reliefMat);
  emblem.scale.set(1, 1, 0.35);
  group.add(emblem);

  return group;
}

function buildObelisk() {
  const group = new THREE.Group();
  const graniteMat = new THREE.MeshStandardMaterial({
    color: "#7f5448",
    roughness: 0.6,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#e5bc5b",
    metalness: 0.88,
    roughness: 0.22,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 1.3), graniteMat);
  base.position.y = -1.22;
  group.add(base);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.48, 2.2, 4),
    graniteMat
  );
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 0.05;
  group.add(shaft);

  const pyramidion = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.48, 4),
    goldMat
  );
  pyramidion.rotation.y = Math.PI / 4;
  pyramidion.position.y = 1.38;
  group.add(pyramidion);

  return group;
}

export function createArtifactModel(modelType = "vase", { scale = 1 } = {}) {
  let group;
  switch (modelType) {
    case "column":
      group = buildColumn();
      break;
    case "helmet":
      group = buildHelmet();
      break;
    case "pot":
      group = buildPot();
      break;
    case "coin":
      group = buildCoin();
      break;
    case "obelisk":
      group = buildObelisk();
      break;
    case "vase":
    default:
      group = buildVase();
      break;
  }

  group.scale.setScalar(scale);
  addShadowToGroup(group);
  return group;
}

export function disposeObject3D(root) {
  if (!root) return;
  root.traverse((object) => {
    if (object.isMesh) {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) {
        object.material.forEach((m) => m?.dispose());
      } else {
        object.material?.dispose();
      }
    }
  });
}
