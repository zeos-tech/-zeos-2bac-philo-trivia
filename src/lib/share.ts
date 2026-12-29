import type { QuizResult } from "@/types/quiz";

export type PromoPlatform = "whatsapp" | "instagram" | "facebook";

export interface PromoCaption {
  id: PromoPlatform;
  label: string;
  text: string;
}

function withUtm(rawUrl: string, source: PromoPlatform): string {
  try {
    const url = new URL(rawUrl);
    url.searchParams.set("utm_source", source);
    url.searchParams.set("utm_medium", "share");
    url.searchParams.set("utm_campaign", "result");
    return url.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Ready-to-post promotional captions generated from a result, one per platform.
 * Every link carries a UTM source so shared visits can be told apart later.
 */
export function buildPromoCaptions({
  result,
  siteUrl,
  challengeUrl,
}: {
  result: QuizResult;
  siteUrl: string;
  challengeUrl: string | null;
}): PromoCaption[] {
  const score = `${result.correct}/${result.total}`;
  const accuracy = `${result.accuracy}%`;
  const title = result.moduleTitle?.trim() || "اختبار الفلسفة";

  const waSite = withUtm(siteUrl, "whatsapp");
  const waChallenge = challengeUrl ? withUtm(challengeUrl, "whatsapp") : null;
  const waText = [
    `جبت ${score} (${accuracy}) في «${title}» على «رحلة الفيلسوف».`,
    waChallenge ? `هل تتغلبني؟ نفس الأسئلة، 10 أسئلة:\n${waChallenge}` : null,
    `راجع الفلسفة للباكالوريا مجاناً: ${waSite}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const igSite = withUtm(siteUrl, "instagram");
  const igChallenge = challengeUrl ? withUtm(challengeUrl, "instagram") : null;
  const igText = [
    `${score} في «${title}» — ${accuracy}`,
    "اختبار مجاني لمراجعة الفلسفة للباكالوريا، مع شرح بعد كل سؤال.",
    igChallenge ? `تحدَّ صديقك في نفس الأسئلة:\n${igChallenge}` : null,
    `الرابط: ${igSite}`,
    "#باكالوريا #الفلسفة #رحلة_الفيلسوف #2BAC",
  ]
    .filter(Boolean)
    .join("\n\n");

  const fbSite = withUtm(siteUrl, "facebook");
  const fbChallenge = challengeUrl ? withUtm(challengeUrl, "facebook") : null;
  const fbText = [
    `نتيجة اختبار «${title}»: ${score} (${accuracy}) على «رحلة الفيلسوف»، تطبيق مجاني لمراجعة الفلسفة للباكالوريا.`,
    fbChallenge
      ? `هل تتغلبني؟ 10 أسئلة من نفس المحور:\n${fbChallenge}`
      : null,
    `جرّبه مجاناً: ${fbSite}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return [
    { id: "whatsapp", label: "واتساب", text: waText },
    { id: "instagram", label: "إنستغرام", text: igText },
    { id: "facebook", label: "فيسبوك", text: fbText },
  ];
}
