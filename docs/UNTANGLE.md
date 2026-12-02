# Untangle log

Scope: restructure for locality and remove dead weight. Comments are cleaned at
the same time: rationale and external-constraint comments stay, decorative ones
go. There are no tests in the repo, so the skill's test-pruning step does not
apply.

## Status (2026-11-23)

Implemented in this pass:

- one level/locale/site manifest, consumed by the app and the scripts;
- one page composition, metadata builder, JSON-LD path and breadcrumb model;
- one quiz store and one score; the second score system, `xp` and the provider
  are gone; legacy state is normalized in one place;
- one start path per quiz kind, one submit/advance path, one attempt object;
- game/page god components split; copy split into site/curriculum/labels;
- dead components, fields, actions and exports removed;
- manifest, service worker and OG ownership resolved (OG is a committed asset;
  manifest and SW are generated);
- checks: level/OG counts derived, explanation files must be imported, dialogs
  share one focus/escape/scroll implementation.

Deliberately deferred (documented, not hidden):

- a shared `scripts/lib` manifest module: the scripts already read the JSON
  manifests; the remaining duplication is URL/env/count helpers and is low-risk;
- the static curriculum import map beside `levels.json` (Next needs static
  imports; a runtime guard catches a missing bank);
- a typed `partialize` pick, a `QUIZ_KINDS` table and versioned Zustand
  migrations (current merge works and is covered by the legacy test);
- feedback for an unknown `?module=` id (silent no-op today);
- a nonce-based CSP (impossible with static export; documented in SECURITY.md).

## UI pass (2026-11-24)

The screen was rebuilt around one direction: **paper and red pen**. Product:
Arabic MCQ revision for the Moroccan bac. Character: patient, exact, a little
scholarly. World: the annotated exam copy — ruled paper, ink, a numbered
margin, the teacher's pen. Moments: the question as an exam card, the result as
a bulletin. Signature: the ink tick / pen stroke in the margin, used only in
feedback and the bulletin.

The pass was run with the [unslop](https://github.com/heydamir/unslop) skill by
Damir Sokolovsky (CC BY 4.0).

What changed:

- every cyan/violet gradient, glow, glass panel, drifting orb and emoji was
  removed; one tinted neutral ramp and one accent remain;
- Cairo was replaced by IBM Plex Sans Arabic (interface), Amiri (reading) and
  IBM Plex Mono (figures); `font-bold` went from 95 uses to none on body copy;
- the hero is an asymmetric split showing a real curriculum question being
  marked, with the explanation in the margin — the product is the visual;
- the app is a worksheet: progress rail on the reading start, quiz in the fluid
  column, instead of a 448px strip inside a marketing page;
- the quiz, result, dashboard, module page, level list and dialogs were rebuilt
  on three primitives (`Button`, `Progress`, `PenMark`) and the `.sheet` class;
- Arabic copy at 10–11px was raised to 13px, and the mono face no longer catches
  Arabic glyphs;
- the leaked `${...}` template placeholders in the hero, meta description and
  FAQ (all three locales) are real interpolations now;
- `framer-motion` was removed (no component used it after the rewrite);
- the OG card, theme colour, manifest colours and viewport `themeColor` follow
  the new palette; dark mode follows the OS;
- the feature list no longer uses icons, so the positional icon-key debt is gone;
- `lucide-react` 1.0 dropped brand icons: the GitHub link uses the inlined mark
  in `src/components/ui/GitHubMark.tsx`.

## UX pass (2026-12-02)

The flows were measured at 390×844 and 1440×900 before changing anything.

Problems found:

- the hero's primary action ("ابدأ الاختبار الآن") scrolled to a browser of
  levels, so starting a quiz always took a second, unexplained click;
- a correct answer auto-advanced after 1.4s and never showed the explanation,
  so the product's main learning content only appeared on mistakes;
- once the correction appeared, the primary action fell below the fold on a
  390×844 phone (measured: button bottom at 761–900px);
- after answering, focus stayed on a removed option and Enter did nothing, so
  keyboard and screen-reader users lost their place;
- an unknown `?module=` id silently did nothing;
- starting another quiz discarded an unfinished attempt without a word.

What changed:

- the hero action starts the recommended module for the current level, resumes
  an unfinished attempt instead of replacing it, and is an anchor so it still
  works before hydration (the app's default level is now 2BAC, matching the
  copy and the product's audience);
- every answer shows the concept note and the explanation, and the next question
  is user-paced; `NEXT_DELAY_MS` is gone;
- the action bar sticks to the viewport bottom inside the sheet while a
  correction is taller than the screen, and is part of the sheet, so it scrolls
  away with the card (verified: the last note clears the bar at the card end);
- focus moves to the question on mount, to the primary action after answering,
  and to the bulletin heading when a quiz ends; Enter continues, `1–4` select;
- an unknown module link shows a quiet notice and clears the query string;
- `pendingStart` in the store holds a start request when an attempt is open, and
  one confirmation dialog asks whether to replace it or continue;
- re-opening the module you are already in resumes it instead of restarting.

### Focus mode (2026-12-02)

A review flagged that the marketing page and a live quiz shared one screen, and
that resume controls appeared twice. Both came from the same cause: the quiz
was a section inside the landing page with the progress rail beside it.

- `ExamMode` sets `data-exam` on `<html>` while an attempt or its result is
  open. CSS then hides `[data-marketing]`, the rail, the footer and the header
  links, and collapses the worksheet to one 760px column.
- The result keeps focus mode until it is closed, so the bulletin is not
  surrounded by marketing copy.
- It is rendered inside the worksheet, so a page without a quiz (`/fr`, `/en`)
  never hides its content, even when an attempt exists in storage.
- The rail's resume block is therefore no longer visible during a quiz; one
  banner remains.
- Light-theme muted text on the sunken surface was 4.41:1; `ink-3` moved to
  `#665e53` (5.05:1). The explanation callout carries a warm tint behind the
  pen rule.
- Curriculum rows are now one link with a hover surface instead of a small
  "صفحة المحور" target; completed modules are marked in the level browser.

## Problems (grouped)

### 1. The same curriculum facts are written in four places

- `src/lib/curriculum.ts` hardcodes the `LevelId` union, level order, bank
  grouping, slug map and the inverse map.
- `scripts/generate-seo.mjs` copies the bank→slug table (the comment even says
  “Must match”).
- `scripts/check-content.mjs` copies the bank list a third time.
- `src/app/(ar)/[level]/[module]/page.tsx` rebuilds the module-page list while
  `MODULE_PAGES` sits unused.

**Fix:** `src/data/levels.json` is the single manifest (`id`, `slug`, `banks`).
`curriculum.ts`, both scripts and `generateStaticParams` derive from it.

### 2. The same locale facts are written in five places

- `localePath`, `HTML_LANG`, `TEXT_DIR`, `HREFLANG_PATHS` in `i18n/locales.ts`.
- `OG_LOCALES` in `lib/seo.ts`.
- Hardcoded `ar-MA`/`rtl`/`ar_MA`/`Home` in `jsonld.ts`, `manifest.json`, the
  footer, header and breadcrumb.
- `/`, `/fr/`, `/en/` repeated in `generate-seo.mjs` and `public/sw.js`.
- Locale labels duplicated in header and footer.

**Fix:** `src/data/locales.json` is the single manifest. All maps, labels,
hreflang, OG locales, SW precache and sitemap entries derive from it.

### 3. Site identity is written in three places

- Default URL, repo URL, brand and OG path/size in `lib/site.ts`.
- The same values again in `generate-seo.mjs` and `generate-og.mjs`.
- Theme colours duplicated between `seo.ts` and `manifest.json`.

**Fix:** `src/data/site.json` is the single manifest; scripts read it too.

### 4. The Arabic page is a clone of the FR/EN landing page

- `(ar)/page.tsx` and `LandingPage.tsx` assemble the same sections with already
  drifted differences (stats vs dashboard, play target, JSON-LD set).
- Header/footer/main wrappers are repeated on every page and easy to forget.
- Three JSON-LD stacks; two metadata builders; three breadcrumb
  implementations.

**Fix:** `RootShell` owns chrome and `<main id="main">`; one `LandingPage`
accepts an optional interactive island; one `PageSeo` and one
`buildPageMetadata`; one breadcrumb model rendered as both `<nav>` and JSON-LD.

### 5. Two score systems for one answer

- `ScoringProvider` owns points/streak/rank and its own `localStorage`.
- The game store owns a second `score`/`xp` and a capped history.
- `xp` is written, never read; `endQuiz` invents `xpEarned`; the result card
  needs both currencies to describe one session.

**Fix:** one persisted `points`/`currentStreak`/lifetime counters in the store;
scoring helpers stay pure; remove `ScoringProvider` and `xp`. Old `zeos-stats`
is read once for migration.

### 6. One answer event has three owners

- `QuizCard` decides the advance delay, `GameShell` decides whether to end, and
  the store decides the next index.
- Per-question state depends on a parent `key`; including the mode in the key
  restarts the timer and loses the selection.
- Four flags represent “answered”.

**Fix:** a single attempt object and two store actions (`submitAnswer`,
`advanceOrEnd`) own the transition; the card resets on `question.id` and only
renders.

### 7. “Start a quiz” is rebuilt in four places

Four call sites scan modules by hand, ignore `getModuleById`, and two produce
different titles for the same review quiz.

**Fix:** store actions `startModuleQuiz(id)`, `startDailyChallenge()`,
`startReview(refs)`; views pass ids, never question arrays.

### 8. Mistake identity is a string format owned four times

`moduleId:questionId` is encoded in `daily.ts`, decoded in the store, rebuilt in
`explanations.ts` and assumed by the JSON files; `mistakes` and
`mistakeCounts` are hand-synchronised.

**Fix:** one `QuestionRef` codec; one `mistakes: Record<key, {count, lastMissedAt}>`
in the store; `questionsForRefs` resolves them.

### 9. God components

`QuizCard` 561 lines, `GameShell` 495, `RetentionDashboard` 320, `ModulePage`
307, `i18n/content.ts` 639. Each mixes presentation, policy, copy and data
lookup.

**Fix:** split by reason to change:
- `i18n/content.ts` → `site-content`, `curriculum-copy`, `labels`.
- `GameShell` → `GameHeader`, `QuizSession`, `LevelBrowser`, `EndQuizDialog`.
- `QuizCard` → `QuizTimer`, `AnswerOptions`, `ConceptFeedback`.
- `RetentionDashboard` → four cards + one data hook.
- `ModulePage` → `SampleQuestionCard`, `Breadcrumbs`.

### 10. Dead and speculative surface

- `ui/Button.tsx` (unused, obsolete tokens).
- `MODULE_PAGES`, `TOTAL_PHILOSOPHERS`, `EXPLANATION_COUNT`, `SITE.license`,
  `footer.play`, `nav.home`.
- Store actions `addXp`, `completeQuiz`, `unlockConcept`; provider `lastAnswer`,
  `resetScore`, `getRankInfo`.
- Unused exports of internal types/helpers.

**Fix:** delete or unexport. Remove the obsolete `--color-ink/gold/parchment`
tokens.

### 11. Duplicated presentation rules

- CTA gradient copied in three places; card styling has `.glass-panel` and
  `GlassCard`; section width/z-index repeated per section; streak tiers and
  time limits copied across shell/card/lib.
- `QuizCard` passes `timeLimit` as `timeTaken` on timeout.

**Fix:** one `Cta` primitive, one surface class, one `Section`, one
`ScoreHud`, one rules module; timeouts submit without a fabricated duration.

### 12. Build-generated assets are hand-maintained

- `public/sw.js` precaches a hardcoded locale list and needs a manual cache
  version.
- `public/manifest.json` duplicates site identity.
- `og.png` embeds hardcoded counts and is only regenerated manually.

**Fix:** generate SW, manifest and OG from the manifests during `build`.

## Verification

- `npm run lint`, `tsc --noEmit`, `npm run build` including the content check.
- Browser flow: home → daily → wrong answer + explanation → next → end →
  result → review; resume after reload; study mode; module page; FR/EN pages.
- Header/JSON-LD/canonical spot checks on `/`, `/fr/`, `/en/`, one module page.
- Second read-only audit after the refactor; fix anything still worth fixing.
