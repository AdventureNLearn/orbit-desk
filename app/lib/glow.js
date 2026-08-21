import * as THREE from "three";

export function makeGlowSprite(color, size) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(255,236,190,0.95)");
  g.addColorStop(0.22, "rgba(196,160,255,0.55)");
  g.addColorStop(0.55, "rgba(88,60,180,0.18)");
  g.addColorStop(1, "rgba(8,4,24,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      color: color || 0xe8d6ff,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  spr.scale.set(size || 4.2, size || 4.2, 1);
  spr.raycast = () => {};
  return spr;
}

export function makeStarfield(count) {
  const n = count || 700;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 16 + Math.random() * 28;
    const a = Math.random() * Math.PI * 2;
    const b = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(b) * Math.cos(a);
    pos[i * 3 + 1] = r * Math.cos(b) * 0.55 + 2;
    pos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    const tint = 0.72 + Math.random() * 0.28;
    col[i * 3] = 0.72 * tint;
    col[i * 3 + 1] = 0.68 * tint;
    col[i * 3 + 2] = 1 * tint;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
}

export function makeLabel(text, color, scale) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(4,16,32,0.72)";
  ctx.fillRect(18, 14, 220, 36);
  ctx.strokeStyle = "rgba(125,211,252,0.4)";
  ctx.strokeRect(18.5, 14.5, 219, 35);
  ctx.font = "600 18px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#" + new THREE.Color(color).getHexString();
  ctx.fillText(String(text).slice(0, 22), 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  spr.scale.set(scale, scale * 0.25, 1);
  spr.raycast = () => {};
  spr.userData.title = text;
  return spr;
}

function geoForWire(kind, r) {
  if (kind === "box") return new THREE.BoxGeometry(r * 1.4, r * 1.4, r * 1.4);
  if (kind === "octa") return new THREE.OctahedronGeometry(r, 0);
  if (kind === "tetra") return new THREE.TetrahedronGeometry(r, 0);
  if (kind === "dodeca") return new THREE.DodecahedronGeometry(r, 0);
  if (kind === "diamond") return new THREE.OctahedronGeometry(r, 0);
  if (kind === "cylinder") return new THREE.CylinderGeometry(r * 0.55, r * 0.55, r * 1.6, 12);
  if (kind === "cone") return new THREE.ConeGeometry(r * 0.85, r * 1.6, 10);
  if (kind === "torus" || kind === "ring") return new THREE.TorusGeometry(r * 0.85, r * 0.12, 8, 24);
  if (kind === "icosa") return new THREE.IcosahedronGeometry(r, 1);
  return new THREE.SphereGeometry(r, 16, 12);
}

export function makeWireBody(hex, radius, kind) {
  const r = radius || 1.03;
  const geo = geoForWire(kind || "icosa", r);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geo),
    new THREE.LineBasicMaterial({ color: hex || 0xffffff, transparent: true, opacity: 0.42 }),
  );
  wire.raycast = () => {};
  return wire;
}

export function makeWell(radius, hex, opacity) {
  const geo = new THREE.RingGeometry(0.08, radius, 72);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: hex || 0x7dd3fc,
      transparent: true,
      opacity: opacity == null ? 0.22 : opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
}

export function makeGlowRing(radius, hex, opacity) {
  const pts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({
      color: hex || 0x7dd3fc,
      transparent: true,
      opacity: opacity == null ? 0.5 : opacity,
    }),
  );
}

export function moonMat() {
  return new THREE.MeshStandardMaterial({
    roughness: 0.28,
    metalness: 0.22,
    emissive: 0xffffff,
    emissiveIntensity: 0.45,
  });
}

export function makeGlassShell(radius, hex, opacity) {
  return new THREE.Mesh(
    new THREE.IcosahedronGeometry(radius, 2),
    new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.22,
      transparent: true,
      opacity: opacity == null ? 0.16 : opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
}

export function makeGeodeWire(hex, radius, kind) {
  const r = radius || 1.03;
  const geo = geoForWire(kind || "icosa", r);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geo),
    new THREE.LineBasicMaterial({
      color: hex || 0xffffff,
      transparent: true,
      opacity: 0.72,
    }),
  );
  wire.raycast = () => {};
  wire.userData.kind = "wire";
  return wire;
}

export function makeSaturnRing(hex, inner, outer) {
  const geo = new THREE.RingGeometry(inner || 1.55, outer || 1.95, 64);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: hex || 0xc4b5fd,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  mesh.raycast = () => {};
  return mesh;
}

export function makeHexPlate(radius, hex) {
  const geo = new THREE.CylinderGeometry(radius, radius, 0.04, 6);
  geo.rotateY(Math.PI / 6);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.14,
      roughness: 0.3,
      metalness: 0.15,
      depthWrite: false,
    }),
  );
  mesh.position.y = -0.12;
  mesh.raycast = () => {};
  return mesh;
}

export function makeCrystal(hex, size) {
  const mesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(size || 0.12, 0),
    new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.55,
      roughness: 0.12,
      metalness: 0.4,
    }),
  );
  mesh.raycast = () => {};
  mesh.userData.kind = "crystal";
  return mesh;
}

export function makeCore(hex, size) {
  const spr = makeGlowSprite(hex, size || 2.4);
  spr.userData.kind = "core";
  return spr;
}
