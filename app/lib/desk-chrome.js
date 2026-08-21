function load(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null");
  } catch (e) {
    return null;
  }
}

function save(key, s) {
  try {
    sessionStorage.setItem(key, JSON.stringify(s));
  } catch (e) {
    /* ignore */
  }
}

export function bindPanelChrome(el, opts) {
  if (!el) return;
  const key = opts.key;
  const minW = opts.minW || 260;
  const minH = opts.minH || 160;
  const zoomVar = opts.zoomVar || "--desk-zoom";

  function clamp(s) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    s.w = Math.max(minW, Math.min(vw - 16, s.w));
    s.h = Math.max(minH, Math.min(vh - 16, s.h));
    s.x = Math.max(8, Math.min(vw - s.w - 8, s.x));
    s.y = Math.max(8, Math.min(vh - s.h - 8, s.y));
    s.zoom = Math.max(0.75, Math.min(1.45, s.zoom));
    return s;
  }

  const saved = load(key);
  const s = clamp(saved || opts.defaults());

  function apply() {
    clamp(s);
    el.style.left = s.x + "px";
    el.style.top = s.y + "px";
    el.style.right = "auto";
    el.style.bottom = "auto";
    el.style.width = s.w + "px";
    el.style.height = s.h + "px";
    el.style.setProperty(zoomVar, String(s.zoom));
    el.classList.toggle("is-locked", s.locked);
    el.classList.toggle("is-narrow", s.w < 380);
    el.classList.toggle("is-short", s.h < 200);
    const lock = el.querySelector(opts.lock || "#desk-lock");
    if (lock) lock.textContent = s.locked ? "Unlock" : "Lock";
    save(key, s);
  }

  let mode = null;
  let sx = 0;
  let sy = 0;
  let ox = 0;
  let oy = 0;
  let ow = 0;
  let oh = 0;

  function start(ev, next) {
    if (s.locked) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    mode = next;
    sx = ev.clientX;
    sy = ev.clientY;
    ox = s.x;
    oy = s.y;
    ow = s.w;
    oh = s.h;
    ev.preventDefault();
  }

  function onMove(ev) {
    if (!mode) return;
    const dx = ev.clientX - sx;
    const dy = ev.clientY - sy;
    if (mode === "move") {
      s.x = ox + dx;
      s.y = oy + dy;
    } else {
      s.w = ow + dx;
      s.h = oh + dy;
    }
    apply();
  }

  function onUp() {
    mode = null;
  }

  function bindHandle(node, next) {
    if (!node) return;
    node.style.touchAction = "none";
    node.addEventListener("pointerdown", (ev) => {
      if (next === "move" && ev.target.closest("button, a, select, input, textarea, label")) return;
      start(ev, next);
      try {
        node.setPointerCapture(ev.pointerId);
      } catch (e) {
        /* optional */
      }
    });
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerup", onUp);
    node.addEventListener("pointercancel", onUp);
  }

  bindHandle(el.querySelector(opts.bar || "#desk-bar"), "move");
  bindHandle(el.querySelector(opts.grip || "#desk-grip"), "resize");
  window.addEventListener("resize", apply);

  const lockBtn = el.querySelector(opts.lock || "#desk-lock");
  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      s.locked = !s.locked;
      apply();
    });
  }
  const zin = el.querySelector(opts.zoomIn || "#desk-zoom-in");
  const zout = el.querySelector(opts.zoomOut || "#desk-zoom-out");
  if (zin) zin.addEventListener("click", () => { s.zoom = Math.min(1.45, +(s.zoom + 0.1).toFixed(2)); apply(); });
  if (zout) zout.addEventListener("click", () => { s.zoom = Math.max(0.75, +(s.zoom - 0.1).toFixed(2)); apply(); });

  apply();
}
