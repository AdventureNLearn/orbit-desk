import { TRI, BASIS } from "./language.js";

const KEY = "orbit-desk-claim";
const KEY_SHAPE = /\b(sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{20,}|xai-[A-Za-z0-9]{12,}|BEGIN PRIVATE KEY)\b/;

export function emptyClaim() {
  return { text: "", because: "", basis: "Evidence", tri: "Unproven", signed: false, updated: "" };
}

export function loadClaim() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyClaim();
    const c = { ...emptyClaim(), ...JSON.parse(raw) };
    if (!BASIS.includes(c.basis)) c.basis = "Evidence";
    if (!TRI.includes(c.tri)) c.tri = "Unproven";
    c.signed = !!c.signed;
    return c;
  } catch (e) {
    return emptyClaim();
  }
}

export function saveClaim(partial) {
  const next = { ...loadClaim(), ...partial, updated: new Date().toISOString() };
  const blob = String(next.text || "") + " " + String(next.because || "");
  if (KEY_SHAPE.test(blob)) return { ok: false, error: "Looks like a secret. Keep it off this card.", claim: loadClaim() };
  next.text = String(next.text || "").trim().slice(0, 400);
  next.because = String(next.because || "").trim().slice(0, 240);
  if (!next.text) return { ok: false, error: "Type the claim first.", claim: next };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    return { ok: false, error: "Could not save on this machine.", claim: next };
  }
  return { ok: true, error: "", claim: next };
}

export function paintClaim(el, onChange) {
  if (!el) return;
  const c = loadClaim();
  el.innerHTML = "";
  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  el.appendChild(h("h3", "claim-h", "Judge this sitting"));
  el.appendChild(h("p", "meta", "You type the claim. You score it. Nothing here calls a model."));

  const ta = document.createElement("textarea");
  ta.rows = 3;
  ta.maxLength = 400;
  ta.placeholder = "What claim is this sitting making?";
  ta.value = c.text;
  const because = document.createElement("textarea");
  because.rows = 2;
  because.maxLength = 240;
  because.placeholder = "File, observation, or guess — say which.";
  because.value = c.because;

  function lab(name, node) {
    const l = h("label", "lbl", name);
    l.appendChild(node);
    el.appendChild(l);
  }
  lab("The claim", ta);
  lab("Because", because);

  function pills(name, opts, current, key) {
    const wrap = h("div", "pills");
    wrap.appendChild(h("span", "lbl", name));
    opts.forEach((opt) => {
      const b = h("button", current === opt ? "is-on" : "", opt);
      b.type = "button";
      b.onclick = () => {
        wrap.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x === b));
        wrap.dataset.val = opt;
      };
      if (current === opt) wrap.dataset.val = opt;
      wrap.appendChild(b);
    });
    wrap.dataset.key = key;
    el.appendChild(wrap);
    return wrap;
  }
  const pBasis = pills("Basis", BASIS, c.basis, "basis");
  const pTri = pills("Tri", TRI, c.tri, "tri");

  const err = h("p", "claim-err", "");
  el.appendChild(err);
  const row = h("div", "claim-actions");
  const save = h("button", "", "Save");
  save.type = "button";
  const sign = h("button", "", c.signed ? "Signed" : "Sign");
  sign.type = "button";
  row.appendChild(save);
  row.appendChild(sign);
  el.appendChild(row);

  function read() {
    return {
      text: ta.value,
      because: because.value,
      basis: pBasis.dataset.val || c.basis,
      tri: pTri.dataset.val || c.tri,
    };
  }
  save.onclick = () => {
    const r = saveClaim({ ...read(), signed: false });
    err.textContent = r.error || (r.ok ? "Saved (unsigned)." : "");
    if (onChange) onChange(r.claim);
  };
  sign.onclick = () => {
    const r = saveClaim({ ...read(), signed: true });
    err.textContent = r.error || (r.ok ? "Signed on this machine." : "");
    sign.textContent = r.claim && r.claim.signed ? "Signed" : "Sign";
    if (onChange) onChange(r.claim);
  };
}
