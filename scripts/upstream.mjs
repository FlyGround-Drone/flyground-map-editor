// Check the public surface independently of any consumer.
import assert from "node:assert/strict";
import { readFileSync, lstatSync } from "node:fs";

const json = file => JSON.parse(readFileSync(file, "utf8"));
const paths = Object.values(json("exports.json")).flat().sort();
assert.deepEqual(paths, json("package.json").files, "Keep package files aligned with exports.json");
assert.equal(new Set(paths).size, paths.length);
for (const path of paths) {
  assert(/^(src|firmware|scripts|tests|vendor)\/(?:[\w+-][\w.+-]*\/)*[\w+-][\w.+-]*$/.test(path), path);
  assert(lstatSync(path).isFile(), path);
}
console.log("Checked", paths.length, "exported files");
