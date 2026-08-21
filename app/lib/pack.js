const MAX_FIELDS = 8;
const MAX_MOONS = 30;

export async function loadIndex() {
  const r = await fetch("./packs/index.json", { cache: "no-store" });
  if (!r.ok) throw new Error("Missing packs/index.json");
  return r.json();
}

export async function loadPack(id, index) {
  const row = (index.packs || []).find((p) => p.id === id) || (index.packs || [])[0];
  if (!row) throw new Error("No packs listed.");
  const r = await fetch("./packs/" + row.file, { cache: "no-store" });
  if (!r.ok) throw new Error("Missing pack " + row.file);
  const pack = await r.json();
  const issues = validatePack(pack);
  if (issues.length) throw new Error(issues[0]);
  return pack;
}

export function validatePack(pack) {
  const err = [];
  if (!pack || !pack.id || !pack.fields) err.push("Pack needs id and fields.");
  if (pack && pack.fields && pack.fields.length > MAX_FIELDS) err.push("More than 8 fields.");
  const ids = new Set();
  (pack.fields || []).forEach((f) => {
    if (ids.has(f.id)) err.push("Duplicate field id " + f.id);
    ids.add(f.id);
    const moons = f.moons || [];
    if (moons.length > MAX_MOONS) err.push("Field " + f.id + " has more than 30 moons.");
    const names = new Set();
    moons.forEach((m) => {
      if (ids.has(m.id)) err.push("Duplicate id " + m.id);
      ids.add(m.id);
      if (names.has(m.name)) err.push("Duplicate moon name " + m.name + " in " + f.id);
      names.add(m.name);
      if (!m.help || !m.first || !m.stop) err.push("Moon " + m.id + " needs help, first, stop.");
    });
  });
  if (pack.skyMode === "ecliptic") {
    if (!Array.isArray(pack.bodies) || !pack.bodies.length) err.push("Ecliptic pack needs bodies.");
    if ((pack.bodies || []).length > 24) err.push("More than 24 pose bodies.");
  }
  return err;
}

export function fieldById(pack, id) {
  return (pack.fields || []).find((f) => f.id === id) || pack.fields[0];
}

export function moonById(field, id) {
  const moons = (field && field.moons) || [];
  return moons.find((m) => m.id === id) || moons[0];
}

export function namedMoons(field) {
  return ((field && field.moons) || []).filter((m) => m.kind !== "sealed");
}
