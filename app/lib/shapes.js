const SPINE = ["notice", "name", "count", "question", "check", "stop", "carry"];

export function honeycombAt(index, spacing) {
  if (index === 0) return { x: 0, z: 0 };
  let ring = 1;
  let count = 1;
  while (count + ring * 6 <= index) {
    count += ring * 6;
    ring += 1;
  }
  const posInRing = index - count;
  const side = Math.floor(posInRing / ring);
  const sidePos = posInRing % ring;
  const dirs = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  const dir = dirs[side % 6];
  const dir2 = dirs[(side + 2) % 6];
  const q = dir[0] * ring + dir2[0] * sidePos;
  const r = dir[1] * ring + dir2[1] * sidePos;
  return {
    x: spacing * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r),
    z: spacing * ((3 / 2) * r),
  };
}

export function layoutWalk(shapeId, steps) {
  const out = {};
  if (shapeId === "spine") {
    steps.forEach((id, i) => {
      out[id] = { x: 0, y: 0.12 + i * 0.3, z: -1.55 + i * 0.12 };
    });
  } else if (shapeId === "integrity-triangle") {
    out.notice = { x: 0, y: 0.62, z: -1.2 };
    out.name = { x: -1.25, y: 0.32, z: 0.78 };
    out.count = { x: 1.25, y: 0.32, z: 0.78 };
  } else {
    steps.forEach((id, i) => {
      const h = honeycombAt(i, 0.88);
      out[id] = { x: h.x, y: 0.22, z: h.z };
    });
  }
  steps.forEach((id, i) => {
    if (!out[id]) {
      const h = honeycombAt(i, 0.88);
      out[id] = { x: h.x, y: 0.22, z: h.z };
    }
  });
  return out;
}

export function nextShape(current) {
  const all = ["honeycomb", "spine", "integrity-triangle"];
  const i = all.indexOf(current);
  return all[(i + 1) % all.length];
}

export { SPINE };
