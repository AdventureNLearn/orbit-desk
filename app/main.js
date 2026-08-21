import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { loadIndex, loadPack, fieldById, moonById } from "./lib/pack.js";
import { planetPose, moonLocal, eclipticPose, SUN, FIELD_SPAN } from "./lib/solar.js";
import { makeGlowSprite, makeStarfield, makeLabel, makeWireBody, makeWell, makeGlowRing, moonMat } from "./lib/glow.js";
import { bindPanelChrome } from "./lib/desk-chrome.js";
import { paintClaim } from "./lib/claim.js";
import { sunCard, fieldCard, moonCard, bodyCard, walkLine } from "./lib/cards.js";
import { layoutWalk, nextShape } from "./lib/shapes.js";
import { ringIndex, ringName, WALK } from "./lib/language.js";

const $ = (id) => document.getElementById(id);
const statusEl = $("status");
const pickEl = $("pick");
const failEl = $("fail");
const canvas = $("c");
const peekEl = $("peek");

function fail(msg) {
  statusEl.textContent = msg;
  failEl.style.display = "block";
  failEl.textContent = msg;
}

const params = new URLSearchParams(location.search);
let pack = null;
let sit = { fieldId: "", moonId: "", walkIndex: 0, shape: "honeycomb" };
let playing = false;
let lastStep = 0;
let prevT = 0;
const hits = [];
const fieldGroups = [];
const moonMeshes = [];
const bodyMeshes = [];
const walkSparks = [];
let scene, camera, renderer, controls, raycaster, pointer;
let sunGroup;
let clock;
let fpsLow = 0;

function hexNum(c) {
  return parseInt(String(c || "#7dd3fc").slice(1), 16);
}

function paintDesk(card) {
  $("d-head").textContent = card.title;
  $("d-kind").textContent = card.kind;
  $("d-where").textContent = card.where || "";
  $("d-why").textContent = card.what || "";
  $("d-train").textContent = card.trainer || "";
}

function paintWalk() {
  const box = $("d-steps");
  box.innerHTML = "";
  (pack.walk || []).forEach((id, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = walkLine(id).label;
    b.className = i === sit.walkIndex ? "is-on" : "";
    b.onclick = () => { sit.walkIndex = i; playing = false; paintWalk(); };
    box.appendChild(b);
  });
}

function currentCard() {
  if (sit.kind === "body" && sit.body) return bodyCard(sit.body);
  const field = fieldById(pack, sit.fieldId);
  if (sit.kind === "field") return fieldCard(field, true);
  if (sit.kind === "moon") return moonCard(moonById(field, sit.moonId), field, true);
  return sunCard(pack);
}

function retarget(partial) {
  Object.assign(sit, partial);
  paintDesk(currentCard());
  paintWalk();
  $("sel-field").value = sit.fieldId;
  paintMoonList();
}

function paintMoonList() {
  const field = fieldById(pack, sit.fieldId);
  const list = $("moon-list");
  list.innerHTML = "";
  (field.moons || []).forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "moon" + (m.id === sit.moonId ? " is-on" : "");
    b.textContent = m.name + " · " + ringName(m.tri, m.kind);
    b.onclick = () => retarget({ kind: "moon", moonId: m.id, fieldId: field.id });
    list.appendChild(b);
  });
}

function paintPicker(index) {
  const selP = $("sel-pack");
  const selF = $("sel-field");
  selP.innerHTML = "";
  (index.packs || []).forEach((p) => {
    const o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.name;
    selP.appendChild(o);
  });
  selP.value = pack.id;
  selP.onchange = () => { location.search = "?pack=" + encodeURIComponent(selP.value); };
  selF.innerHTML = "";
  pack.fields.forEach((f) => {
    const o = document.createElement("option");
    o.value = f.id;
    o.textContent = f.name;
    selF.appendChild(o);
  });
  selF.value = sit.fieldId;
  selF.onchange = () => {
    const f = fieldById(pack, selF.value);
    const m = (f.moons || [])[0];
    retarget({ kind: "field", fieldId: f.id, moonId: m ? m.id : "" });
  };
  paintMoonList();
}

function lookAt(x, y, z, dist) {
  const t = new THREE.Vector3(x, y, z);
  controls.target.copy(t);
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.lengthSq() < 0.01) dir.set(0.4, 0.5, 1);
  camera.position.copy(t).add(dir.multiplyScalar(dist || 18));
}

function setView(name) {
  document.querySelectorAll("#dock [data-view]").forEach((b) => b.classList.toggle("is-on", b.dataset.view === name));
  if (name === "top") {
    camera.position.set(0, 36, 0.2);
    controls.target.set(0, 0, 0);
  } else if (name === "side") {
    camera.position.set(28, 4, 0);
    controls.target.set(0, 0, 0);
  } else if (name === "close") {
    const f = fieldGroups[pack.fields.findIndex((x) => x.id === sit.fieldId)] || sunGroup;
    const p = f.position;
    lookAt(p.x, p.y, p.z, 8);
  } else {
    camera.position.set(0, 10, 28);
    controls.target.set(0, 0, 0);
  }
}

function buildSky() {
  scene.add(makeStarfield(720));
  sunGroup = new THREE.Group();
  sunGroup.position.set(SUN.x, SUN.y, SUN.z);
  const sunWell = makeWell(SUN.r, 0x5ce1ff, 0.28);
  const sunGlow = makeGlowSprite(0x7dd3fc, 11);
  const sunLab = makeLabel(pack.sun.title, 0x5ce1ff, 8);
  sunLab.position.y = 2.2;
  sunGroup.add(sunWell, sunGlow, makeGlowRing(SUN.r * 0.92, 0x7dd3fc, 0.45), sunLab);
  sunGroup.userData.hit = { kind: "sun" };
  scene.add(sunGroup);
  hits.push(sunWell);
  sunWell.userData.hit = { kind: "sun" };

  pack.fields.forEach((field, i) => {
    const g = new THREE.Group();
    const color = hexNum(field.color);
    const well = makeWell(FIELD_SPAN, color, 0.28);
    well.userData.hit = { kind: "field", fieldId: field.id };
    const wire = makeWireBody(color, 1.15, field.wire);
    const glow = makeGlowSprite(color, 4.6);
    const lab = makeLabel(field.name, color, 4.2);
    lab.position.y = 2.05;
    [0, 1, 2].forEach((ring) => {
      const r = makeGlowRing(1.0 + ring * 0.28, color, ring === 0 ? 0.55 : 0.28);
      r.userData.ring = ring;
      g.add(r);
    });
    g.add(well, wire, glow, lab);
    g.userData.field = field;
    g.userData.index = i;
    scene.add(g);
    fieldGroups.push(g);
    hits.push(well);

    const mat = moonMat();
    (field.moons || []).forEach((moon) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat.clone());
      mesh.material.color = new THREE.Color(color);
      mesh.material.emissive = new THREE.Color(color);
      const sealed = moon.kind === "sealed";
      mesh.scale.setScalar(sealed ? 0.7 : moon.tri === "Supported" ? 1.05 : moon.tri === "Disputed" ? 0.8 : 0.88);
      mesh.userData.hit = { kind: "moon", fieldId: field.id, moon };
      mesh.userData.moon = moon;
      mesh.userData.field = field;
      mesh.userData._ring = ringIndex(moon.tri, moon.kind);
      g.add(mesh);
      moonMeshes.push(mesh);
      hits.push(mesh);
    });
  });

  if (pack.skyMode === "ecliptic") {
    const ring = makeGlowRing(9.4, 0x7dd3fc, 0.35);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
    (pack.bodies || []).forEach((body) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(body.kind === "luminary" ? 0.38 : 0.26, 14, 12),
        moonMat(),
      );
      mesh.material.color = new THREE.Color(body.kind === "luminary" ? 0xfde68a : 0x7dd3fc);
      mesh.material.emissive = mesh.material.color;
      const lab = makeLabel(body.name, 0xfde68a, 2.4);
      lab.position.y = 0.55;
      mesh.add(lab);
      mesh.userData.hit = { kind: "body", body };
      mesh.userData.body = body;
      scene.add(mesh);
      bodyMeshes.push(mesh);
      hits.push(mesh);
    });
  }

  (pack.walk || []).forEach((id) => {
    const spr = makeGlowSprite(0xfbbf24, 0.9);
    spr.userData.walkId = id;
    sunGroup.add(spr);
    walkSparks.push(spr);
  });
}

function poseFields(t) {
  fieldGroups.forEach((g) => {
    const p = planetPose(g.userData.index, t);
    g.position.set(p.x, p.y, p.z);
    const field = g.userData.field;
    const siblings = (field.moons || []).map((m) => {
      m._ring = ringIndex(m.tri, m.kind);
      return m;
    });
    g.children.forEach((ch) => {
      if (!ch.userData.moon) return;
      const local = moonLocal(ch.userData.moon, siblings, t, ch.userData._ring);
      ch.position.set(local.x, local.y, local.z);
    });
  });
  bodyMeshes.forEach((m) => {
    const b = m.userData.body;
    const p = eclipticPose(b.longitude, b.latitude, t);
    m.position.set(p.x, p.y, p.z);
  });
  const layout = layoutWalk(sit.shape, pack.walk || []);
  walkSparks.forEach((spr, i) => {
    const id = spr.userData.walkId;
    const p = layout[id] || { x: 0, y: 0.2, z: 0 };
    spr.position.set(p.x, p.y + 1.4, p.z);
    const on = i === sit.walkIndex;
    spr.material.opacity = on ? 0.95 : 0.28;
    spr.scale.setScalar(on ? 1.3 : 0.7);
  });
  const live = pack.fields.findIndex((f) => f.id === sit.fieldId);
  fieldGroups.forEach((g, i) => {
    const hot = i === live;
    g.children.forEach((ch) => {
      if (ch.isSprite && ch.material && ch.material.opacity != null && ch.userData.walkId == null) {
        /* field glow sprite is first additive */
      }
      if (ch.material && ch.material.opacity != null && ch.type === "Sprite" && !ch.userData.walkId && ch.scale.x > 2) {
        ch.material.opacity = hot ? 0.85 : 0.5;
      }
    });
  });
}

function onPointer(ev) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const found = raycaster.intersectObjects(hits, false)[0];
  if (!found) {
    peekEl.classList.add("is-off");
    pickEl.textContent = "hover a field or moon";
    return null;
  }
  const hit = found.object.userData.hit;
  let card = sunCard(pack);
  if (hit.kind === "field") card = fieldCard(fieldById(pack, hit.fieldId), hit.fieldId === sit.fieldId);
  if (hit.kind === "moon") card = moonCard(hit.moon, fieldById(pack, hit.fieldId), hit.fieldId === sit.fieldId);
  if (hit.kind === "body") card = bodyCard(hit.body);
  pickEl.textContent = card.kind + " · " + card.title;
  peekEl.classList.remove("is-off");
  peekEl.style.left = Math.min(ev.clientX + 14, window.innerWidth - 280) + "px";
  peekEl.style.top = Math.min(ev.clientY + 14, window.innerHeight - 120) + "px";
  peekEl.innerHTML = '<div class="bk">' + card.kind + '</div><div class="t">' + card.title + "</div><div>" + card.where + "</div>";
  return hit;
}

function bootThree() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(1.7, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02040c);
  scene.fog = new THREE.FogExp2(0x02040c, 0.012);
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 10, 28);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  clock = new THREE.Clock();
  scene.add(new THREE.AmbientLight(0x9bd7ff, 0.55));
  const key = new THREE.PointLight(0x7dd3fc, 1.4, 80);
  key.position.set(0, 8, 6);
  scene.add(key);
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });
  canvas.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerdown", (ev) => {
    const hit = onPointer(ev);
    if (!hit) return;
    if (hit.kind === "sun") retarget({ kind: "sun" });
    if (hit.kind === "field") retarget({ kind: "field", fieldId: hit.fieldId });
    if (hit.kind === "moon") retarget({ kind: "moon", fieldId: hit.fieldId, moonId: hit.moon.id });
    if (hit.kind === "body") retarget({ kind: "body", body: hit.body });
  });
}

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();
  if (playing && t - lastStep > 5.2) {
    lastStep = t;
    sit.walkIndex = (sit.walkIndex + 1) % (pack.walk || []).length;
    paintWalk();
  }
  poseFields(t);
  controls.update();
  renderer.render(scene, camera);
  const dt = Math.max(t - prevT, 0.0001);
  prevT = t;
  const fps = 1 / dt;
  const el = $("p-fps");
  el.textContent = String(Math.round(fps));
  el.className = fps < 20 ? "bad" : fps < 28 ? "warn" : "";
  if (fps < 20) {
    fpsLow += 1;
    if (fpsLow > 120) statusEl.textContent = "GPU slow — wells stay, hide extra glow if needed.";
  } else fpsLow = 0;
}

async function main() {
  try {
    bindPanelChrome($("desk"), {
      key: "orbit-desk",
      defaults: () => ({ x: 8, y: window.innerHeight - 310, w: Math.min(520, window.innerWidth * 0.46), h: 300, zoom: 1, locked: false }),
    });
    const index = await loadIndex();
    const want = params.get("pack") || index.default || "studio";
    pack = await loadPack(want, index);
    sit.fieldId = pack.fields[0].id;
    sit.moonId = (pack.fields[0].moons[0] || {}).id || "";
    sit.kind = "sun";
    $("pose-banner").hidden = pack.skyMode !== "ecliptic";
    paintPicker(index);
    paintDesk(sunCard(pack));
    paintWalk();
    paintClaim($("claim-slot"));
    bootThree();
    buildSky();
    $("btn-prev").onclick = () => {
      sit.walkIndex = (sit.walkIndex + pack.walk.length - 1) % pack.walk.length;
      playing = false;
      paintWalk();
    };
    $("btn-next").onclick = () => {
      sit.walkIndex = (sit.walkIndex + 1) % pack.walk.length;
      playing = false;
      paintWalk();
    };
    $("btn-play").onclick = () => {
      playing = !playing;
      lastStep = clock.getElapsedTime();
      $("btn-play").textContent = playing ? "Pause" : "Play";
    };
    $("btn-shape").onclick = () => { sit.shape = nextShape(sit.shape); };
    document.querySelectorAll("#dock [data-view]").forEach((b) => {
      b.onclick = () => setView(b.dataset.view);
    });
    statusEl.textContent = pack.name + " · " + pack.fields.length + " fields";
    tick();
  } catch (e) {
    fail(String(e && e.message ? e.message : e));
  }
}

main();
