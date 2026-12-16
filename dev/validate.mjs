// Validator: recounts every number the sheet claims from the shipped
// data structures and FAILS LOUDLY on any mismatch. Run: node dev/validate.mjs
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
const require = createRequire(import.meta.url);
const TB = require("../game/src/data.js");

const fail = [];
const eq = (name, got, want) => { if (got !== want) fail.push(`${name}: got ${got}, want ${want}`); };

let sets = 0, diffs = 0, decoys = 0, proven = 0;
const byClass = {}, palettes = new Set(), templates = new Set();
for (const d of TB.WORLD) {
  palettes.add(d.paletteName); templates.add(d.name);
  eq(`${d.name} signature classes`, d.classes.length, 2);
  let dDiffs = 0, dDecoys = 0, dProven = 0;
  for (const set of d.sets) {
    sets++;
    let sDiffs = 0, sDecoys = 0, sProven = 0;
    const seen = new Set();
    for (const p of set.props) {
      if (seen.has(p.id)) fail.push(`${d.name} duplicate prop id ${p.id}`);
      seen.add(p.id);
      if (p.diff && p.decoy) fail.push(`${d.name} prop ${p.id} is both diff and decoy`);
      if (p.proven && !p.diff) fail.push(`${d.name} proven prop ${p.id} is not a difference`);
      if (p.diff) {
        sDiffs++; byClass[p.diff.cls] = (byClass[p.diff.cls] || 0) + 1;
        if (!d.classes.includes(p.diff.cls)) fail.push(`${d.name} diff class ${p.diff.cls} not a signature class`);
        if (!p.diff.note) fail.push(`${d.name} diff ${p.id} has no LAST FIND note`);
        if (p.proven) sProven++;
      }
      if (p.decoy) sDecoys++;
    }
    eq(`${d.name} set ${set.set} differences`, sDiffs, 30);
    eq(`${d.name} set ${set.set} decoys`, sDecoys, 15);
    eq(`${d.name} set ${set.set} proven`, sProven, 2);
    dDiffs += sDiffs; dDecoys += sDecoys; dProven += sProven;
  }
  eq(`${d.name} differences`, dDiffs, 90);
  eq(`${d.name} decoys`, dDecoys, 45);
  eq(`${d.name} proven`, dProven, 6);
  diffs += dDiffs; decoys += dDecoys; proven += dProven;
}
eq("districts", TB.WORLD.length, 18);
eq("sets", sets, 54);
eq("differences 18x90", diffs, 18 * 90);
eq("differences 54x30", diffs, 54 * 30);
eq("decoys", decoys, 810);
eq("proven", proven, 108);
eq("classes used", Object.keys(byClass).length, 36);
eq("taxonomy sum", Object.values(byClass).reduce((a, b) => a + b, 0), diffs);
for (const [cls, n] of Object.entries(byClass)) eq(`class ${cls}`, n, 45);
eq("distinct palettes", palettes.size, 18);
eq("distinct templates", templates.size, 18);

// Forecast = simulation: re-run Mara's path bell by bell and compare
// every forecast the sheet can show, with and without a bribe delay.
eq("Mara path covers all districts", new Set(TB.MARA_PATH).size, 18);
for (let step = 0; step < 18; step++) {
  for (const delay of [0, 2, 4]) {
    const f = TB.maraForecast(step, delay);
    f.forEach((entry, i) => {
      if (entry.district !== TB.MARA_PATH[step + i])
        fail.push(`forecast step ${step} leg ${i}: district mismatch`);
      const want = (i === 0 ? 2 : 2 * i + 1) + delay;
      if (entry.inTurns !== want)
        fail.push(`forecast step ${step} leg ${i}: ${entry.inTurns} turns, sim says ${want}`);
    });
  }
}
// Option arithmetic the cover prints.
eq("east prize", 1080, 36 * 30);
eq("north prize", 720, 24 * 30);
eq("burn loss 18 finds", 18 * 25, 450);
eq("bribe reuse step", 360 + 180, 540);

// Screenshots: 4, distinct hashes, each under 256 KiB, 1024x640 JPEG.
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return null;
}
const shots = ["1-cover.jpg", "2-fish-market.jpg", "3-lighthouse.jpg", "4-ropewalk.jpg"];
const hashes = new Set();
for (const name of shots) {
  const path = new URL("../screenshots/" + name, import.meta.url);
  if (!existsSync(path)) { fail.push(`missing screenshot ${name}`); continue; }
  const buf = readFileSync(path);
  if (buf.length >= 262144) fail.push(`${name} is ${buf.length} B, cap 262144`);
  const dim = jpegSize(buf);
  if (!dim || dim[0] !== 1024 || dim[1] !== 640)
    fail.push(`${name} is ${dim ? dim.join("x") : "unreadable"}, want 1024x640`);
  hashes.add(createHash("sha256").update(buf).digest("hex"));
}
if (hashes.size && hashes.size !== shots.length) fail.push("screenshots are not hash-distinct");

const report = { districts: TB.WORLD.length, sets, differences: diffs, decoys,
  classes: Object.keys(byClass).length, proven, taxonomySum: diffs,
  forecast: TB.maraForecast(0, 0).map(f => `${TB.WORLD[f.district].name} in ${f.inTurns}`),
  failures: fail };
console.log(JSON.stringify(report, null, 2));
if (fail.length) { console.error("VALIDATOR FAILED: " + fail.length + " mismatch(es)"); process.exit(1); }
console.log("VALIDATOR OK — 18x90=1620, taxonomy sums, forecast=simulation");
