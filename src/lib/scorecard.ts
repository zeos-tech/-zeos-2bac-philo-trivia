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

/** Renders the result as a 1080×1080 PNG, drawn with the app's own tokens. */
export async function renderScorecard(result: QuizResult): Promise<Blob | null> {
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
  ctx.fillText("رحلة الفيلسوف", SIZE / 2, 210);

  ctx.fillStyle = INK_2;
  ctx.font = `400 32px ${FONT_ARABIC}`;
  ctx.fillText(result.moduleTitle ?? "اختبار الفلسفة", SIZE / 2, 272);

  ctx.fillStyle = INK;
  ctx.font = `400 176px ${FONT_MONO}`;
  ctx.fillText(`${result.correct}/${result.total}`, SIZE / 2, 520);

  ctx.fillStyle = INK_2;
  ctx.font = `400 36px ${FONT_ARABIC}`;
  ctx.fillText(
    `الدقة ${result.accuracy}% · ${result.pointsEarned} نقطة`,
    SIZE / 2,
    596,
  );

  if (result.challenge?.beat !== undefined) {
    ctx.fillStyle = PEN;
    ctx.font = `400 32px ${FONT_ARABIC}`;
    ctx.fillText(
      `تحدي صديق: ${result.challenge.beat} من ${result.total}`,
      SIZE / 2,
      668,
    );
  }

  ctx.fillStyle = PEN;
  ctx.fillRect(SIZE / 2 - 56, 722, 112, 4);

  ctx.fillStyle = INK_3;
  ctx.font = `400 30px ${FONT_MONO}`;
  ctx.fillText("zeos-philo.pages.dev", SIZE / 2, 900);

  ctx.font = `400 28px ${FONT_ARABIC}`;
  ctx.fillText("من ZEOS", SIZE / 2, 950);

  ctx.direction = "ltr";

  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob), "image/png"),
  );
}

export async function downloadScorecard(result: QuizResult): Promise<void> {
  const blob = await renderScorecard(result);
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
