import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const files = ["package.blood", "rpg.blood", "interp.blood", "analyzer.blood", "main.blood", "tests.blood"];
const out = {};
for (const name of files) {
  out[name] = fs.readFileSync(path.join(root, name), "utf8");
}
const js = `window.BLOOD_APP_SOURCES = ${JSON.stringify(out, null, 2)};\n`;
fs.writeFileSync(path.join(root, "dist", "sources.js"), js, "utf8");
console.log("Generated dist/sources.js with", files.length, "Blood source files.");
