import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(readFileSync(join(root, "app/packs/index.json"), "utf8"));
const MAX_FIELDS = 8;
const MAX_MOONS = 30;
let fails = 0;

function fail(msg) {
  fails += 1;
  console.error("FAIL", msg);
}

function ok(msg) {
  console.log("OK  ", msg);
}

if (!index.packs || !index.packs.length) fail("index has no packs");

for (const row of index.packs) {
  const pack = JSON.parse(readFileSync(join(root, "app/packs", row.file), "utf8"));
  if (pack.id !== row.id) fail(row.id + " id mismatch file");
  if (!["sitting", "ecliptic"].includes(pack.skyMode)) fail(pack.id + " bad skyMode");
  if (!pack.sun || !pack.sun.title) fail(pack.id + " missing sun");
  if (!Array.isArray(pack.fields) || pack.fields.length < 1) fail(pack.id + " no fields");
  if (pack.fields.length > MAX_FIELDS) fail(pack.id + " more than 8 fields");
  const ids = new Set();
  for (const f of pack.fields) {
    if (ids.has(f.id)) fail(pack.id + " dup field " + f.id);
    ids.add(f.id);
    if (!/^#[0-9A-Fa-f]{6}$/.test(f.color || "")) fail(pack.id + " " + f.id + " color");
    const moons = f.moons || [];
    if (moons.length > MAX_MOONS) fail(pack.id + " " + f.id + " >30 moons");
    const names = new Set();
    for (const m of moons) {
      if (ids.has(m.id)) fail(pack.id + " dup id " + m.id);
      ids.add(m.id);
      if (names.has(m.name)) fail(pack.id + " dup name " + m.name);
      names.add(m.name);
      for (const k of ["help", "first", "stop", "tri", "basis"]) {
        if (!m[k]) fail(pack.id + " " + m.id + " missing " + k);
      }
    }
  }
  if (pack.skyMode === "ecliptic") {
    if (!pack.bodies || !pack.bodies.length) fail(pack.id + " ecliptic without bodies");
    if ((pack.bodies || []).length > 24) fail(pack.id + " too many bodies");
    for (const b of pack.bodies || []) {
      if (typeof b.longitude !== "number") fail(pack.id + " body " + b.id + " longitude");
      if (b.source && /jpl|de440|de441/i.test(b.source) && /example/i.test(pack.source || "") === false) {
        fail(pack.id + " must not claim JPL without a real engine");
      }
    }
    if (pack.source !== "example-not-ephemeris") {
      ok(pack.id + " source=" + pack.source + " (must not pretend this repo computed it)");
    }
  }
  const blob = JSON.stringify(pack).toLowerCase();
  for (const city of ["miami", "orlando", "tampa", "jacksonville", "tallahassee", "gainesville", "grand rapids"]) {
    if (blob.includes(city)) fail(pack.id + " municipality sample: " + city);
  }
  for (const brand of ["sovereign-lens", "shatter-protocol", "mission-spine"]) {
    if (blob.includes(brand)) fail(pack.id + " skill brand: " + brand);
  }
  ok(pack.id + " · " + pack.fields.length + " fields · " + [...ids].length + " ids");
}

if (fails) {
  console.error("\n" + fails + " fail(s)");
  process.exit(1);
}
console.log("\nsmoke green");
