// Lullock — the bedtime puzzle that dims you to sleep.
// make.fun entrypoint (Node 22, zero dependencies).
//
// The game is a static page: index.html + app.js + style.css. This
// entrypoint copies those three files into the output directory the
// harness gives us via $MAKEFUN_OUTPUT_DIR (default ./output).
// The repo is mounted read-only in the scoring sandbox, so we only
// ever copy out — never write in place.

import { copyFileSync, mkdirSync, chmodSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const FILES = ["index.html", "app.js", "style.css"];

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "./output");
mkdirSync(outDir, { recursive: true });

// Fail fast if any game file is missing — a half-copied game is worse
// than a loud failure.
for (const name of FILES) {
  if (!existsSync(name)) {
    console.error(`error: missing source file ${name}`);
    process.exit(1);
  }
}

for (const name of FILES) {
  const dest = join(outDir, name);
  copyFileSync(name, dest);
  chmodSync(dest, 0o644);
  // Verify the copy landed whole: byte counts must match the source.
  const srcBytes = statSync(name).size;
  const dstBytes = statSync(dest).size;
  if (srcBytes !== dstBytes) {
    console.error(`error: ${name} copied ${dstBytes} bytes, expected ${srcBytes}`);
    process.exit(1);
  }
  console.log(`wrote ${dest} (${dstBytes} bytes)`);
}

console.log(`Lullock ready: ${FILES.length} files in ${outDir}. Open index.html in a browser.`);
process.exit(0);
