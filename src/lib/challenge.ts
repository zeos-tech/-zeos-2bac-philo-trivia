import type { QuizQuestion } from "@/types/quiz";

export const CHALLENGE_SIZE = 10;
export const CHALLENGE_PARAM = "challenge";
export const SEED_PARAM = "seed";
export const BEAT_PARAM = "beat";

/** Deterministic PRNG, so a seed always yields the same quiz. */
export function seededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const random = seededRandom(seed);
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function pickChallengeQuestions(
  questions: QuizQuestion[],
  seed: number,
  count = CHALLENGE_SIZE,
): QuizQuestion[] {
  return seededShuffle(questions, seed).slice(0, count);
}

/** Per-question seed derived from the quiz seed and the question id. */
export function optionSeed(seed: number, questionId: string): number {
  let hash = 2166136261;
  for (let index = 0; index < questionId.length; index += 1) {
    hash ^= questionId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (seed ^ hash) >>> 0;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 900000) + 100000;
}

/** Stable seed for a normal result, so sharing the same result gives one challenge. */
export function resultSeed(
  moduleId: string,
  correct: number,
  total: number,
): number {
  let hash = 2166136261;
  const key = `${moduleId}:${correct}:${total}`;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 900000) + 100000;
}

/** Relative link to a 10-question challenge, optionally with the score to beat. */
export function challengeHref(
  moduleId: string,
  seed?: number,
  beat?: number,
): string {
  const params = new URLSearchParams();
  params.set(CHALLENGE_PARAM, moduleId);
  if (seed !== undefined) params.set(SEED_PARAM, String(seed));
  if (beat !== undefined) params.set(BEAT_PARAM, String(beat));
  return `/?${params.toString()}#play`;
}

/** Absolute link for sharing; must be called in the browser. */
export function challengeUrl(
  moduleId: string,
  seed: number,
  beat: number,
  origin = typeof window !== "undefined" ? window.location.origin : "",
): string {
  const href = challengeHref(moduleId, seed, beat);
  return origin ? `${origin}${href}` : href;
}
