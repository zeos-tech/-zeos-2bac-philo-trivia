import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

/**
 * Renders the social card from an SVG so it can be regenerated without a
 * browser. Counts and dimensions come from the same manifests as the app.
 *
 * `node scripts/generate-og.mjs [output]` — default `public/og.png`.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const readJson = (relative) =>
  JSON.parse(fs.readFileSync(path.join(root, relative), "utf8"));

const site = readJson("src/data/site.json");
const levels = readJson("src/data/levels.json");
const modules = levels.flatMap((level) =>
  level.banks.flatMap((bank) =>
    readJson(`src/data/curriculum/${bank}`),
  ),
);
const questions = modules.reduce(
  (total, module) => total + (module.quiz?.length ?? 0),
  0,
);

const host = (
  process.env.NEXT_PUBLIC_SITE_URL || site.url
).replace(/^https?:\/\//, "").replace(/\/+$/, "");

const output = process.argv[2]
  ? path.resolve(root, process.argv[2])
  : path.join(root, "public", site.ogImage.replace(/^\//, ""));

const READING = "Amiri, Noto Naskh Arabic, serif";
const SANS = "Noto Sans Arabic, Noto Sans, sans-serif";

// Palette: the paper sheet, ink, and the one red pen.
const PAPER = "#f6f1e7";
const INK = "#1c1a17";
const INK_2 = "#56504a";
const INK_3 = "#857c6f";
const RULE = "rgba(28,26,23,0.14)";
const PEN = "#b03a2c";

const W = site.ogWidth;
const H = site.ogHeight;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${RULE}"/>

  <!-- the margin rule of the exam copy -->
  <line x1="${W - 44}" y1="72" x2="${W - 44}" y2="${H - 72}" stroke="${PEN}" stroke-width="2" stroke-opacity="0.5"/>

  <g font-family="${SANS}" fill="${INK_3}" direction="rtl">
    <text x="${W - 72}" y="104" font-size="22" text-anchor="start">مجاني · مفتوح المصدر · بدون حساب</text>
  </g>

  <g text-anchor="start" font-family="${READING}" fill="${INK}" direction="rtl">
    <text x="${W - 72}" y="292" font-size="96">${site.name}</text>
  </g>

  <g text-anchor="start" font-family="${SANS}" fill="${INK_2}" direction="rtl">
    <text x="${W - 72}" y="356" font-size="38">اختبار الفلسفة للباكالوريا المغربية</text>
  </g>

  <!-- the correction stroke: a tick in the margin -->
  <path d="M 78 300 c 18 16 30 34 42 56 c 20 -54 52 -96 96 -130"
        fill="none" stroke="${PEN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>

  <g font-family="${SANS}" fill="${INK_3}" direction="rtl">
    <text x="${W - 72}" y="${H - 118}" font-size="24" text-anchor="start">
      \u200F${questions}\u200F سؤالاً · \u200F${modules.length}\u200F محاور · \u200F${levels.length}\u200F مستويات
    </text>
    <text x="${W - 72}" y="${H - 74}" font-size="24" text-anchor="end" direction="ltr">${host}</text>
  </g>
</svg>`;

fs.mkdirSync(path.dirname(output), { recursive: true });
await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9 })
  .toFile(output);

console.log(`${path.relative(root, output)} written (${W}×${H})`);
