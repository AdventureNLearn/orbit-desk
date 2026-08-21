/** 120s sit-through. No ship mesh. Visits sun + each field, cycles cameras and looks. */

export const DEMO_MS = 120000;

export function demoBeats(pack) {
  const fields = pack.fields || [];
  const beats = [
    { t: 0, camera: "orbit", look: "geodesic", kind: "sun", say: "Sun · this sitting" },
    { t: 8, camera: "orbit", look: "geodesic", kind: "sun", say: "Catalog stays in the picker" },
  ];
  const slice = 11;
  fields.forEach((f, i) => {
    const t0 = 14 + i * slice;
    beats.push({ t: t0, camera: i % 3 === 1 ? "chase" : i % 3 === 2 ? "cockpit" : "orbit", look: i === 3 ? "glass" : i === 5 ? "hex" : "geodesic", kind: "field", fieldId: f.id, say: f.name });
    const moon = (f.moons || [])[0];
    if (moon) beats.push({ t: t0 + 6, camera: "chase", look: "geodesic", kind: "moon", fieldId: f.id, moonId: moon.id, say: f.name + " · " + moon.name });
  });
  beats.push({ t: 110, camera: "orbit", look: "geodesic", kind: "sun", say: "Gate · a person signs" });
  beats.push({ t: 118, camera: "orbit", look: "geodesic", kind: "sun", say: "Demo complete" });
  return beats;
}
