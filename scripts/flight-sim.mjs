import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
function fail(m) { fails += 1; console.error("FAIL", m); }
function ok(m) { console.log("OK  ", m); }

const pack = JSON.parse(readFileSync(join(root, "app/packs/moira-public.json"), "utf8"));
if (pack.fields.length !== 8) fail("need 8 fields");
else ok("8 fields");
let urls = 0;
for (const f of pack.fields) {
  for (const m of f.moons || []) {
    if (m.url) {
      if (!String(m.url).startsWith("https://moira-astro.com") && !String(m.url).startsWith("https://github.com/TheDaniel166")) fail("url host " + m.url);
      else urls += 1;
    }
  }
}
if (urls < 16) fail("too few source urls: " + urls);
else ok(urls + " https source urls");

const blob = JSON.stringify(pack).toLowerCase();
for (const city of ["miami", "orlando", "grand rapids", "london"]) {
  if (blob.includes(city)) fail("municipality sample " + city);
}
ok("no municipality samples");

const main = readFileSync(join(root, "app/main.js"), "utf8");
const craft = readFileSync(join(root, "app/lib/craft.js"), "utf8");
const look = readFileSync(join(root, "app/lib/look.js"), "utf8");
const demo = readFileSync(join(root, "app/lib/demo.js"), "utf8");
if (!craft.includes('id: "orbit"') || !craft.includes('id: "chase"') || !craft.includes('id: "cockpit"')) fail("three cameras");
else ok("cameras orbit/chase/cockpit");
if (!craft.includes("craft-mount")) fail("no mount");
else ok("empty craft mount (no ship mesh in scaffold)");
if (craft.includes(".glb") || craft.includes("spaceship")) fail("scaffold must not ship a mesh");
if (!look.includes("geodesic") || !look.includes("glass") || !look.includes("hex") || !look.includes("well")) fail("looks");
else ok("looks selectable");
if (!demo.includes("120000") && !demo.includes("DEMO_MS")) fail("demo length");
else ok("120s demo");
if (!main.includes("pinWorldCard")) fail("world cards");
else ok("body-locked cards");
if (!main.includes("startDemo")) fail("demo hook");
else ok("demo hook in main");

if (fails) {
  console.error("\n" + fails + " fail(s)");
  process.exit(1);
}
console.log("\nflight-sim green");
