export const SUN = { x: 0, y: 0, z: 0, r: 6.1 };
export const PLANET_R = 1.42;
export const FIELD_SPAN = 3.15;
export const MOON_RAD = [1.92, 2.38, 2.86];
export const MOON_PERIOD = 22;
export const FIELD_PERIOD = 110;
export const ECLIPTIC_R = 9.4;

export const FIELD_ORBIT = [
  { r: 12.4, y: -1.6, angle0: -Math.PI / 2, dir: 1, bob: 0.32 },
  { r: 17.8, y: -2.9, angle0: -Math.PI / 4, dir: 0.72, bob: 0.42 },
  { r: 17.8, y: 3.2, angle0: Math.PI / 4, dir: 0.72, bob: 0.38 },
  { r: 12.4, y: 1.25, angle0: 0, dir: 1, bob: 0.28 },
  { r: 17.8, y: 1.7, angle0: (3 * Math.PI) / 4, dir: 0.72, bob: 0.36 },
  { r: 12.4, y: 3.45, angle0: Math.PI / 2, dir: 1, bob: 0.3 },
  { r: 12.4, y: -3.25, angle0: Math.PI, dir: 1, bob: 0.34 },
  { r: 17.8, y: -0.35, angle0: (5 * Math.PI) / 4, dir: 0.72, bob: 0.4 },
];

export function planetPose(index, tSec) {
  const spec = FIELD_ORBIT[index] || FIELD_ORBIT[0];
  const spin = ((tSec || 0) / FIELD_PERIOD) * Math.PI * 2 * spec.dir;
  const a = spec.angle0 + spin;
  return {
    x: Math.cos(a) * spec.r,
    y: spec.y + Math.sin(a * 1.7) * spec.bob,
    z: Math.sin(a) * spec.r,
    angle: a,
  };
}

export function moonLocal(node, siblings, tSec, ring) {
  const same = (siblings || []).filter((n) => n._ring === ring);
  const slot = Math.max(0, same.findIndex((n) => n.id === node.id));
  const n = Math.max(same.length, 1);
  const pack = 26;
  const belt = Math.floor(slot / pack);
  const localSlot = slot % pack;
  const localN = Math.min(pack, n - belt * pack);
  const rad = MOON_RAD[ring] + belt * 0.12;
  const dir = ring === 1 ? -0.8 : 1;
  const spin = ((tSec || 0) / MOON_PERIOD) * Math.PI * 2 * dir;
  const a = (localSlot / Math.max(localN, 1)) * Math.PI * 2 + spin + ring * 0.19;
  return {
    x: Math.cos(a) * rad,
    y: Math.sin(a * 1.15 + ring) * rad * (0.18 + ring * 0.1),
    z: Math.sin(a) * rad,
  };
}

export function eclipticPose(longitude, latitude, tSec) {
  const a = ((longitude || 0) * Math.PI) / 180;
  const spin = ((tSec || 0) / 80) * 0.15;
  const lat = ((latitude || 0) * Math.PI) / 180;
  const r = ECLIPTIC_R;
  return {
    x: Math.cos(a + spin) * r * Math.cos(lat),
    y: Math.sin(lat) * 2.2,
    z: Math.sin(a + spin) * r * Math.cos(lat),
  };
}
