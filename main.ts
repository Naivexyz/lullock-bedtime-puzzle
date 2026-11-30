// Lullock — the bedtime puzzle that dims you to sleep.
// make.fun entrypoint (Node 22, zero dependencies).
//
// The game is a static page: index.html + app.js + style.css. This
// entrypoint copies those three files into the output directory the
// harness gives us via $MAKEFUN_OUTPUT_DIR (default ./output).
// The repo is mounted read-only in the scoring sandbox, so we only
// ever copy out — never write in place.

import { copyFileSync, mkdirSync, chmodSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const FILES = ["index.html", "app.js", "style.css"];

// Source files live next to this script. The scoring sandbox runs
// `node /bot/main.ts` with cwd `/`, so resolve them relative to the
// script's own directory — never relative to process.cwd().
const scriptDir = dirname(fileURLToPath(import.meta.url));

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "./output");
mkdirSync(outDir, { recursive: true });

// Fail fast if any game file is missing — a half-copied game is worse
// than a loud failure.
for (const name of FILES) {
  const src = join(scriptDir, name);
  if (!existsSync(src)) {
    console.error(`error: missing source file ${name}`);
    process.exit(1);
  }
}

for (const name of FILES) {
  const src = join(scriptDir, name);
  const dest = join(outDir, name);
  copyFileSync(src, dest);
  chmodSync(dest, 0o644);
  // Verify the copy landed whole: byte counts must match the source.
  const srcBytes = statSync(src).size;
  const dstBytes = statSync(dest).size;
  if (srcBytes !== dstBytes) {
    console.error(`error: ${name} copied ${dstBytes} bytes, expected ${srcBytes}`);
    process.exit(1);
  }
  console.log(`wrote ${dest} (${dstBytes} bytes)`);
}

console.log(`Lullock ready: ${FILES.length} files in ${outDir}. Open index.html in a browser.`);
process.exit(0);
