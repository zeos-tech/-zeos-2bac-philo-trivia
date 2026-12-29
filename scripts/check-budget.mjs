import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const LIMIT_KB = 185;

const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
const urls = new Set();
for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
  const text = tag[0];
  if (/\bnoModule\b/.test(text)) continue;
  const src = /src="(\/_next\/static\/[^"]+\.js)"/.exec(text);
  if (src) urls.add(src[1]);
}

if (urls.size === 0) {
  console.error("JS budget: no initial scripts found in out/index.html");
  process.exit(1);
}

let totalGzip = 0;
let totalRaw = 0;
const chunks = [];
for (const url of urls) {
  const file = path.join(outDir, url);
  if (!fs.existsSync(file)) {
    console.error(`JS budget: missing asset ${url}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(file);
  const gzip = zlib.gzipSync(raw, { level: 9 }).length;
  totalRaw += raw.length;
  totalGzip += gzip;
  chunks.push({ url, gzip });
}

const kb = (bytes) => (bytes / 1024).toFixed(1);
chunks.sort((a, b) => b.gzip - a.gzip);
console.log(
  `Initial JS on /: ${chunks.length} chunks, ${kb(totalGzip)} KB gzip (${kb(totalRaw)} KB raw); budget ${LIMIT_KB} KB`,
);
console.log(
  `Largest: ${chunks
    .slice(0, 3)
    .map((chunk) => `${path.basename(chunk.url)} ${kb(chunk.gzip)} KB`)
    .join(", ")}`,
);

if (totalGzip > LIMIT_KB * 1024) {
  console.error(
    `JS budget exceeded: ${kb(totalGzip)} KB gzip > ${LIMIT_KB} KB`,
  );
  process.exit(1);
}
