import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { loadIndex, loadPack, fieldById, moonById } from "./lib/pack.js?v=moira3";
import { planetPose, moonLocal, eclipticPose, SUN, FIELD_SPAN, PLANET_R, MOON_RAD } from "./lib/solar.js?v=moira3";
import {
  makeGlowSprite,
  makeStarfield,
  makeLabel,
  makeWell,
  makeGlowRing,
  moonMat,
  makeGlassShell,
  makeGeodeWire,
  makeSaturnRing,
  makeHexPlate,
  makeCrystal,
  makeCore,
} from "./lib/glow.js?v=moira3";
import { bindPanelChrome } from "./lib/desk-chrome.js?v=moira3";
import { paintClaim } from "./lib/claim.js?v=moira3";
import { sunCard, fieldCard, moonCard, bodyCard, walkLine } from "./lib/cards.js?v=moira3";
import { layoutWalk, nextShape } from "./lib/shapes.js?v=moira3";
import { ringIndex, ringName, WALK } from "./lib/language.js?v=moira3";
import { LOOKS, lookId, applyLook } from "./lib/look.js?v=moira3";
import { CAMERAS, cameraId, createCraft, showRig, stepCraft, applyCraftCamera } from "./lib/craft.js?v=moira3";
import { pinWorldCard, tickWorldCards, worldCardCount } from "./lib/world-cards.js?v=moira3";
import { demoBeats, DEMO_MS } from "./lib/demo.js?v=moira3";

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
let craft = null;
let camMode = cameraId(params.get("camera"));
let lookMode = lookId(params.get("look"));
let demoOn = params.get("demo") === "1";
let demoStart = 0;
let demoBeat = 0;
const sim = { visits: [], fpsMin: 99, cameras: {}, looks: {}, cards: 0, ok: true };

function hexNum(c) {
  return parseInt(String(c || "#7dd3fc").slice(1), 16);
}

function paintDesk(card) {
  $("d-head").textContent = card.title;
  $("d-kind").textContent = card.kind;
  $("d-where").textContent = card.where || "";
  $("d-why").textContent = card.what || "";
  $("d-train").textContent = card.trainer || "";
  const open = $("d-open");
  if (open) {
    if (card.url) {
      open.hidden = false;
      open.href = card.url;
    } else open.hidden = true;
  }
}

function objectForSit() {
  if (sit.kind === "sun") return sunGroup;
  if (sit.kind === "field" || sit.kind === "moon") {
    return fieldGroups[pack.fields.findIndex((f) => f.id === sit.fieldId)] || sunGroup;
  }
  return sunGroup;
}

function pinCurrent() {
  const card = currentCard();
  pinWorldCard(card, objectForSit());
  sim.cards = worldCardCount();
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
  pinCurrent();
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
  camMode = "orbit";
  paintCam();
  if (name === "top") {
    camera.position.set(0, 36, 0.2);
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

function paintCam() {
  document.querySelectorAll("#dock [data-cam]").forEach((b) => b.classList.toggle("is-on", b.dataset.cam === camMode));
}

function setCam(id) {
  camMode = cameraId(id);
  sim.cameras[camMode] = true;
  paintCam();
  if (camMode === "orbit") controls.enabled = true;
}

function setLook(id) {
  lookMode = applyLook(scene, id);
  sim.looks[lookMode] = true;
  const btn = $("btn-look");
  if (btn) btn.textContent = "Look · " + lookMode;
}

function flyCraftToward(target, dt) {
  if (!craft || !target) return;
  const want = target.position.clone();
  want.y += 1.6;
  const dir = want.clone().sub(craft.root.position);
  const dist = dir.length();
  if (dist < 0.2) return;
  dir.normalize();
  craft.yaw = Math.atan2(-dir.x, -dir.z);
  craft.pitch = Math.asin(Math.max(-0.6, Math.min(0.6, dir.y)));
  craft.root.position.lerp(want.clone().add(new THREE.Vector3(0, 0.8, 5.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), craft.yaw)), 1 - Math.exp(-1.8 * dt));
}

function specialistList(moon) {
  if (Array.isArray(moon.sats) && moon.sats.length) return moon.sats.slice(0, 8);
  return [
    { id: moon.id + "-first", name: "First" },
    { id: moon.id + "-stop", name: "Stop" },
    { id: moon.id + "-help", name: "Help" },
  ];
}

function buildSky() {
  scene.add(makeStarfield(900));
  sunGroup = new THREE.Group();
  sunGroup.position.set(SUN.x, SUN.y, SUN.z);
  const sunHit = makeGlassShell(2.35, 0x7dd3fc, 0.12);
  sunHit.userData.hit = { kind: "sun" };
  sunHit.userData.look = "glass";
  const sunWire = makeGeodeWire(0x7dd3fc, 2.55, "icosa");
  sunWire.userData.spin = 0.08;
  sunWire.userData.look = "cage";
  const sunLab = makeLabel(pack.sun.title, 0x5ce1ff, 8);
  sunLab.position.y = 3.1;
  sunLab.userData.look = "label";
  const sunWell = makeWell(SUN.r, 0x5ce1ff, 0.18);
  sunWell.userData.look = "well";
  const sunHex = makeHexPlate(3.4, 0x38bdf8);
  sunHex.userData.look = "hex";
  const sunCore = makeCore(0x7dd3fc, 12);
  sunCore.userData.look = "core";
  const r1 = makeGlowRing(3.4, 0x7dd3fc, 0.45); r1.userData.look = "ring";
  const r2 = makeGlowRing(4.6, 0x38bdf8, 0.28); r2.userData.look = "ring";
  const r3 = makeGlowRing(5.8, 0x67e8f9, 0.16); r3.userData.look = "ring";
  sunGroup.add(sunWell, sunHex, sunCore, sunHit, sunWire, r1, r2, r3, sunLab);
  scene.add(sunGroup);
  hits.push(sunHit);

  pack.fields.forEach((field, i) => {
    const g = new THREE.Group();
    const color = hexNum(field.color);
    const well = makeWell(FIELD_SPAN, color, 0.2);
    well.userData.look = "well";
    const shell = makeGlassShell(PLANET_R, color, 0.18);
    shell.userData.hit = { kind: "field", fieldId: field.id };
    shell.userData.look = "glass";
    const cage = makeGeodeWire(color, PLANET_R * 1.08, field.wire || "icosa");
    cage.userData.spin = 0.12 + (i % 5) * 0.03;
    cage.userData.look = "cage";
    const glow = makeCore(color, 4.8);
    glow.userData.look = "core";
    const lab = makeLabel(field.name, color, 4.2);
    lab.position.y = 2.35;
    lab.userData.look = "label";
    const hex = makeHexPlate(FIELD_SPAN * 0.72, color);
    hex.userData.look = "hex";
    g.add(hex, well, shell, cage, glow, lab);
    MOON_RAD.forEach((rad, ring) => {
      const r = makeGlowRing(rad, color, ring === 0 ? 0.55 : 0.28);
      r.rotation.x = ring === 1 ? 0.18 : ring === 2 ? -0.12 : 0;
      r.userData.look = "ring";
      g.add(r);
    });
    if (field.wire === "torus" || field.wire === "ring" || field.id === "gate") {
      g.add(makeSaturnRing(color, PLANET_R * 1.22, PLANET_R * 1.55));
    }
    for (let c = 0; c < 3; c++) {
      const cr = makeCrystal(color, 0.11 + (c % 2) * 0.04);
      cr.userData.crystal = true;
      cr.userData.phase = i * 0.7 + c * 1.9;
      g.add(cr);
    }
    g.userData.field = field;
    g.userData.index = i;
    g.userData.cage = cage;
    scene.add(g);
    fieldGroups.push(g);
    hits.push(shell);

    (field.moons || []).forEach((moon) => {
      const mg = new THREE.Group();
      const sealed = moon.kind === "sealed";
      const mr = sealed ? 0.16 : moon.tri === "Supported" ? 0.24 : 0.2;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(mr, 12, 10), moonMat());
      hit.material.color = new THREE.Color(color);
      hit.material.emissive = new THREE.Color(color);
      hit.userData.hit = { kind: "moon", fieldId: field.id, moon };
      const moonWire = makeGeodeWire(color, mr * 1.35, "icosa");
      moonWire.userData.spin = 0.4;
      mg.add(makeGlassShell(mr * 0.95, color, 0.28), moonWire, hit, makeCore(color, mr * 6));
      specialistList(moon).forEach((sat, si) => {
        const satMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 8, 6),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }),
        );
        satMesh.userData.sat = sat;
        satMesh.userData.satIndex = si;
        satMesh.userData.hit = { kind: "sat", fieldId: field.id, moon, sat };
        mg.add(satMesh);
        hits.push(satMesh);
      });
      mg.userData.moon = moon;
      mg.userData.field = field;
      mg.userData._ring = ringIndex(moon.tri, moon.kind);
      g.add(mg);
      moonMeshes.push(mg);
      hits.push(hit);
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
  if (sunGroup) {
    sunGroup.children.forEach((ch) => {
      if (ch.userData.spin) ch.rotation.y += ch.userData.spin * 0.01;
    });
  }
  fieldGroups.forEach((g) => {
    const p = planetPose(g.userData.index, t);
    g.position.set(p.x, p.y, p.z);
    const field = g.userData.field;
    const hot = field.id === sit.fieldId;
    const siblings = (field.moons || []).map((m) => {
      m._ring = ringIndex(m.tri, m.kind);
      return m;
    });
    if (g.userData.cage) g.userData.cage.rotation.y = t * g.userData.cage.userData.spin;
    g.children.forEach((ch) => {
      if (ch.userData.crystal) {
        const a = t * 0.35 + ch.userData.phase;
        const rad = 3.05;
        ch.position.set(Math.cos(a) * rad, Math.sin(a * 1.4) * 0.45, Math.sin(a) * rad);
        ch.rotation.y = t;
        return;
      }
      if (!ch.userData.moon) return;
      const local = moonLocal(ch.userData.moon, siblings, t, ch.userData._ring);
      ch.position.set(local.x, local.y, local.z);
      const showSats = hot || sit.moonId === ch.userData.moon.id;
      ch.children.forEach((kid) => {
        if (kid.userData.spin) kid.rotation.y += 0.02;
        if (!kid.userData.sat) return;
        const n = specialistList(ch.userData.moon).length;
        const sa = (kid.userData.satIndex / Math.max(n, 1)) * Math.PI * 2 + t * 1.4;
        const sr = showSats ? 0.48 : 0.38;
        kid.position.set(Math.cos(sa) * sr, Math.sin(sa * 1.3) * 0.12, Math.sin(sa) * sr);
        kid.visible = true;
        if (kid.material) kid.material.opacity = showSats ? 0.95 : 0.45;
      });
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
  if (hit.kind === "sat") {
    card = {
      kind: "Satellite",
      title: hit.sat.name || "Satellite",
      where: "Orbits the " + hit.moon.name + " moon.",
      what: hit.sat.help || "A specialist seat. Only drawn when you approach this moon.",
      trainer: "Moons stay on the planet rings. Satellites stay on the moon.",
    };
  }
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
    if (hit.kind === "sat") retarget({ kind: "moon", fieldId: hit.fieldId, moonId: hit.moon.id });
    if (hit.kind === "body") retarget({ kind: "body", body: hit.body });
  });
}

function startDemo() {
  demoOn = true;
  demoStart = performance.now();
  demoBeat = 0;
  sim.visits = [];
  const btn = $("btn-demo");
  if (btn) btn.classList.add("is-on");
  statusEl.textContent = "Demo · 2 minutes";
}

function stepDemo(now) {
  const elapsed = now - demoStart;
  const beats = demoBeats(pack);
  while (demoBeat < beats.length && elapsed >= beats[demoBeat].t * 1000) {
    const b = beats[demoBeat];
    setCam(b.camera);
    setLook(b.look);
    if (b.kind === "sun") retarget({ kind: "sun" });
    if (b.kind === "field") retarget({ kind: "field", fieldId: b.fieldId, moonId: (fieldById(pack, b.fieldId).moons[0] || {}).id || "" });
    if (b.kind === "moon") retarget({ kind: "moon", fieldId: b.fieldId, moonId: b.moonId });
    statusEl.textContent = Math.round(elapsed / 1000) + "s · " + b.say;
    sim.visits.push({ t: Math.round(elapsed), id: b.fieldId || "sun", say: b.say });
    demoBeat += 1;
  }
  if (elapsed >= DEMO_MS) {
    demoOn = false;
    sim.ok = sim.visits.length >= 8 && worldCardCount() >= 1 && Object.keys(sim.cameras).length >= 1;
    statusEl.textContent = sim.ok ? "Demo complete · flight sim pass" : "Demo complete · sim incomplete";
    window.__orbitDeskSim = sim;
    const btn = $("btn-demo");
    if (btn) btn.classList.remove("is-on");
  }
}

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();
  const dt = Math.max(t - prevT, 0.0001);
  prevT = t;
  if (playing && t - lastStep > 5.2) {
    lastStep = t;
    sit.walkIndex = (sit.walkIndex + 1) % (pack.walk || []).length;
    paintWalk();
  }
  poseFields(t);
  if (demoOn) stepDemo(performance.now());
  if (craft) {
    if (demoOn && camMode !== "orbit") flyCraftToward(objectForSit(), dt);
    else if (camMode !== "orbit") stepCraft(craft, dt);
    applyCraftCamera(craft, camera, controls, camMode, dt);
  }
  if (camMode === "orbit") controls.update();
  tickWorldCards(camera, renderer);
  renderer.render(scene, camera);
  const fps = 1 / dt;
  sim.fpsMin = Math.min(sim.fpsMin, fps);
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
    if (pack.skyMode === "ecliptic") {
      $("pose-banner").hidden = false;
      $("pose-banner").textContent = "Astronomy pose. Interpretation is not this layer.";
    } else if (pack.id === "moira-public") {
      $("pose-banner").hidden = false;
      $("pose-banner").textContent = "Public catalog. They compute. This sitting does not compute DE440.";
    } else {
      $("pose-banner").hidden = true;
    }
    paintPicker(index);
    paintDesk(sunCard(pack));
    paintWalk();
    paintClaim($("claim-slot"));
    bootThree();
    buildSky();
    craft = createCraft(scene);
    showRig(craft, params.get("rig") === "1");
    window.OrbitDesk = { craft, scene, camera, setLook, setCam, sim };
    setLook(lookMode);
    setCam(camMode);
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
    document.querySelectorAll("#dock [data-cam]").forEach((b) => {
      b.onclick = () => setCam(b.dataset.cam);
    });
    $("btn-look").onclick = () => {
      const i = LOOKS.findIndex((l) => l.id === lookMode);
      setLook(LOOKS[(i + 1) % LOOKS.length].id);
    };
    $("btn-demo").onclick = () => startDemo();
    statusEl.textContent = pack.name + " · " + pack.fields.length + " fields · " + CAMERAS.length + " cameras";
    if (demoOn) startDemo();
    tick();
  } catch (e) {
    fail(String(e && e.message ? e.message : e));
  }
}

main();
