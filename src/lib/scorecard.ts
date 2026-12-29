import type { QuizResult } from "@/types/quiz";

const SIZE = 1080;
const PAPER = "#f6f1e7";
const SHEET = "#fffdf8";
const INK = "#1c1a17";
const INK_2 = "#56504a";
const INK_3 = "#665e53";
const RULE = "rgba(28, 26, 23, 0.14)";
const PEN = "#b03a2c";
const FONT_ARABIC = '"IBM Plex Sans Arabic", sans-serif';
const FONT_READING = "Amiri, serif";
const FONT_MONO = '"IBM Plex Mono", monospace';

interface ScorecardOptions {
  /** Absolute link to the seeded challenge; drawn as a QR code. */
  challengeUrl?: string;
}

interface QrCode {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}

type QrFactory = (typeNumber: number, level: "L" | "M" | "Q" | "H") => QrCode;

async function drawQr(
  ctx: CanvasRenderingContext2D,
  data: string,
  top: number,
  size: number,
): Promise<void> {
  const mod = await import("qrcode-generator");
  const factory = ((mod as unknown as { default?: QrFactory }).default ??
    mod) as unknown as QrFactory;
  const qr = factory(0, "M");
  qr.addData(data);
  qr.make();

  const count = qr.getModuleCount();
  const margin = 4;
  const cell = size / (count + margin * 2);
  const left = SIZE / 2 - size / 2;

  // Quiet zone keeps the code scannable against the sheet.
  ctx.fillStyle = SHEET;
  ctx.fillRect(left, top, size, size);

  ctx.fillStyle = INK;
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!qr.isDark(row, col)) continue;
      const x = left + (col + margin) * cell;
      const y = top + (row + margin) * cell;
      ctx.fillRect(x, y, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

/** Renders the result as a 1080×1080 PNG, drawn with the app's own tokens. */
export async function renderScorecard(
  result: QuizResult,
  options: ScorecardOptions = {},
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const pad = 64;
  ctx.beginPath();
  ctx.roundRect(pad, pad, SIZE - pad * 2, SIZE - pad * 2, 36);
  ctx.fillStyle = SHEET;
  ctx.fill();
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.direction = "rtl";
  ctx.textAlign = "center";

  ctx.fillStyle = INK;
  ctx.font = `400 64px ${FONT_READING}`;
  ctx.fillText("رحلة الفيلسوف", SIZE / 2, 178);

  ctx.fillStyle = INK_2;
  ctx.font = `400 32px ${FONT_ARABIC}`;
  ctx.fillText(result.moduleTitle ?? "اختبار الفلسفة", SIZE / 2, 238);

  ctx.fillStyle = INK;
  ctx.font = `400 168px ${FONT_MONO}`;
  ctx.fillText(`${result.correct}/${result.total}`, SIZE / 2, 462);

  ctx.fillStyle = INK_2;
  ctx.font = `400 36px ${FONT_ARABIC}`;
  ctx.fillText(
    `الدقة ${result.accuracy}% · ${result.pointsEarned} نقطة`,
    SIZE / 2,
    532,
  );

  const challengeUrl = options.challengeUrl?.trim();
  const hasChallenge = Boolean(challengeUrl);

  if (hasChallenge) {
    ctx.fillStyle = PEN;
    ctx.font = `400 32px ${FONT_ARABIC}`;
    const headline =
      result.challenge?.beat !== undefined
        ? `تحدي صديق: ${result.challenge.beat} من ${result.total} — هل تتغلبه؟`
        : "هل تتغلبني؟";
    ctx.fillText(headline, SIZE / 2, 600);
  } else {
    ctx.fillStyle = INK_2;
    ctx.font = `400 32px ${FONT_ARABIC}`;
    ctx.fillText("راجع الفلسفة وتحدَّ أصدقاءك", SIZE / 2, 600);
  }

  ctx.fillStyle = PEN;
  ctx.fillRect(SIZE / 2 - 56, 626, 112, 4);

  if (hasChallenge && challengeUrl) {
    await drawQr(ctx, challengeUrl, 642, 202);
    ctx.fillStyle = INK_2;
    ctx.font = `400 28px ${FONT_ARABIC}`;
    ctx.fillText("امسح الرمز لقبول التحدي", SIZE / 2, 892);
  } else {
    ctx.fillStyle = INK_2;
    ctx.font = `400 44px ${FONT_READING}`;
    ctx.fillText("اختبارات مجانية للباكالوريا", SIZE / 2, 790);
  }

  ctx.fillStyle = INK_3;
  ctx.font = `400 30px ${FONT_MONO}`;
  ctx.fillText("zeos-philo.pages.dev", SIZE / 2, 944);

  ctx.font = `400 28px ${FONT_ARABIC}`;
  ctx.fillText("من ZEOS", SIZE / 2, 984);

  ctx.direction = "ltr";

  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob), "image/png"),
  );
}

export async function downloadScorecard(
  result: QuizResult,
  options: ScorecardOptions = {},
): Promise<void> {
  const blob = await renderScorecard(result, options);
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `zeos-philo-${result.moduleId}-${result.correct}-${result.total}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
