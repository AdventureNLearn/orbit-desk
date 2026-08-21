import { ringName, WALK } from "./language.js";

export function sunCard(pack) {
  return {
    kind: "Sun",
    id: "sun",
    title: pack.sun.title,
    where: "Center. One sitting.",
    what: pack.sun.help,
    url: pack.sun.url || pack.home,
    trainer: pack.skyMode === "ecliptic"
      ? "Astronomy pose. Interpretation is not this layer."
      : "Keep the team on this sitting. Do not dump the catalog into the sky.",
  };
}

export function fieldCard(field, hot) {
  const moons = field.moons || [];
  const held = moons.filter((m) => ringName(m.tri, m.kind) === "Held").length;
  const open = moons.filter((m) => ringName(m.tri, m.kind) === "Open").length;
  const hold = moons.filter((m) => ringName(m.tri, m.kind) === "Hold").length;
  return {
    kind: "Field",
    id: field.id,
    title: field.name,
    where: moons.length + " moons · " + held + " held · " + open + " open · " + hold + " hold",
    what: field.help,
    url: field.url,
    trainer: hot ? "This field is on the walk." : "Waiting this step.",
  };
}

export function moonCard(moon, field, hot) {
  const ring = ringName(moon.tri, moon.kind);
  return {
    kind: "Moon · " + ring,
    id: moon.id,
    title: moon.name,
    where: "Lives in the " + field.name + " field.",
    what: moon.help,
    url: moon.url,
    trainer: (moon.kind === "sealed" ? "Capacity only. " : "") +
      "First: " + moon.first + " Stop: " + moon.stop +
      (hot ? " This field is on the walk." : ""),
  };
}

export function bodyCard(body) {
  return {
    kind: "Pose body",
    title: body.name,
    where: "Longitude " + Number(body.longitude).toFixed(1) + "° · " + (body.source || "unspecified"),
    what: body.help || "Caller-supplied pose.",
    trainer: "Example or engine output — read the source line. Not computed here.",
  };
}

export function walkLine(id) {
  return WALK[id] || { label: id, line: "" };
}
