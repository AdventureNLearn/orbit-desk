/** Body-locked hovering cards. Cap 3. Pin / resize / scale. */
import * as THREE from "three";
import { bindPanelChrome } from "./desk-chrome.js";

const MAX = 3;
const cards = [];
const _pos = new THREE.Vector3();
const _ndc = new THREE.Vector3();

export function pinWorldCard(data, object3d) {
  if (!data || !object3d) return null;
  const id = data.id || data.title;
  let row = cards.find((c) => c.id === id);
  if (row) {
    row.data = data;
    row.object3d = object3d;
    paint(row);
    return row;
  }
  if (cards.length >= MAX) {
    const drop = cards.find((c) => !c.follow) || cards[0];
    drop.el.remove();
    cards.splice(cards.indexOf(drop), 1);
  }
  const el = document.createElement("article");
  el.className = "world-card glass";
  el.style.setProperty("--wc-zoom", "1");
  el.innerHTML =
    '<div class="wc-bar"><div class="wc-head"></div><div class="wc-tools">' +
    '<button type="button" class="wc-follow is-on" title="Lock this card to the body">Pin</button>' +
    '<button type="button" class="wc-zoom-out" title="Smaller">−</button>' +
    '<button type="button" class="wc-zoom-in" title="Larger">+</button>' +
    '<button type="button" class="wc-close" title="Close">×</button></div></div>' +
    '<div class="wc-body"><div class="wc-kind"></div><p class="wc-what"></p><a class="wc-open" hidden target="_blank" rel="noopener">Open source page</a></div>' +
    '<div class="wc-grip" aria-hidden="true"></div>';
  document.body.appendChild(el);
  row = { id, el, data, object3d, follow: true };
  bindPanelChrome(el, {
    key: "wc-" + id,
    minW: 200,
    minH: 110,
    zoomVar: "--wc-zoom",
    bar: ".wc-bar",
    grip: ".wc-grip",
    lock: ".wc-none",
    zoomIn: ".wc-zoom-in",
    zoomOut: ".wc-zoom-out",
    defaults: () => ({ x: 72, y: 88, w: 250, h: 158, zoom: 1, locked: false }),
  });
  el.querySelector(".wc-follow").onclick = () => {
    row.follow = !row.follow;
    el.querySelector(".wc-follow").classList.toggle("is-on", row.follow);
    el.querySelector(".wc-follow").textContent = row.follow ? "Pin" : "Free";
  };
  el.querySelector(".wc-close").onclick = () => {
    el.remove();
    const i = cards.indexOf(row);
    if (i >= 0) cards.splice(i, 1);
  };
  cards.push(row);
  paint(row);
  return row;
}

function paint(row) {
  const d = row.data;
  row.el.querySelector(".wc-head").textContent = d.title || "";
  row.el.querySelector(".wc-kind").textContent = d.kind || "";
  row.el.querySelector(".wc-what").textContent = d.what || "";
  const a = row.el.querySelector(".wc-open");
  if (d.url) {
    a.hidden = false;
    a.href = d.url;
  } else a.hidden = true;
}

export function tickWorldCards(camera, renderer) {
  const w = renderer.domElement.clientWidth;
  const h = renderer.domElement.clientHeight;
  cards.forEach((row) => {
    if (!row.follow || !row.object3d) return;
    row.object3d.getWorldPosition(_pos);
    _ndc.copy(_pos).project(camera);
    const front = _ndc.z < 1;
    row.el.style.opacity = front ? "1" : "0.15";
    if (!front) return;
    const x = (_ndc.x * 0.5 + 0.5) * w;
    const y = (-_ndc.y * 0.5 + 0.5) * h;
    const cw = row.el.offsetWidth || 250;
    row.el.style.left = Math.max(8, Math.min(window.innerWidth - cw - 8, x + 16)) + "px";
    row.el.style.top = Math.max(52, Math.min(window.innerHeight - 130, y - 16)) + "px";
  });
}

export function worldCardCount() {
  return cards.length;
}
