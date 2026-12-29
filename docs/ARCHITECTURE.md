# Architecture

## Shape of the system

This is a **static site with one interactive island**.

```text
Request ──> Cloudflare Pages (static files)
                 │
                 ├── /            Arabic app: server-rendered landing + quiz island
                 ├── /fr/         French overview (pure HTML)
                 ├── /en/         English overview (pure HTML)
                 ├── /sitemap.xml /robots.txt /llms.txt   (generated at build)
                 └── /sw.js       offline service worker
```

There is no API, no database and no server runtime. Everything the quiz needs
is bundled at build time; user state is local.

## Route groups

The three locales are separate root layouts, because `lang` and `dir` must be
correct in the **server-rendered** HTML:

| Route | Layout | `<html>` |
| --- | --- | --- |
| `/` | `src/app/(ar)/layout.tsx` | `lang="ar-MA" dir="rtl"` |
| `/fr/` | `src/app/(fr)/layout.tsx` | `lang="fr" dir="ltr"` |
| `/en/` | `src/app/(en)/layout.tsx` | `lang="en" dir="ltr"` |
| `/[level]/[module]/` | `src/app/(ar)/[level]/[module]/page.tsx` | Arabic theme pages |

Client-side patching of `document.documentElement.lang` would not be enough for
crawlers, hence the separate roots. A side effect is that switching language
does a full page load, which is fine (and cacheable) for static content.

## Rendering model

- `src/app/(ar)/page.tsx` is a thin server component: it renders the shared
  `LandingPage` with the two client islands as `interactive`.
- `LandingPage` (`src/components/site/LandingPage.tsx`) is used by all three
  locales; it renders the hero, copy sections, optional stats and the optional
  interactive block. The Arabic page disables stats because the dashboard
  replaces them.
- `RootShell` owns `<html>/<body>`, the skip link, `SiteHeader`, `<main
  id="main">`, `SiteFooter`, `MotionProvider`, background orbs, optional
  analytics and service-worker registration. Pages only render their own
  content, so no page can forget the chrome or the skip target.
- `PageSeo` is the single JSON-LD entry point; `buildPageMetadata` is the single
  metadata builder. Breadcrumbs come from `moduleCrumbs` and are rendered both
  as `<nav>` and `BreadcrumbList`.
- `GameShell` composes `GameHeader`, `QuizSession`, `QuizResultCard` and
  `LevelBrowser`. State and transitions live in the store; the components
  render.
- `RetentionDashboard` is a lazy island above the quiz. It is loaded with
  `ssr: false` so the store and question bank do not enter the initial bundle;
  the server HTML reserves a skeleton.
- Theme pages (`/[level]/[module]/`) are fully server-rendered: overview,
  question distribution, four worked examples with explanations and related
  modules. They pass no client providers.
- `?module=<id>` opens a module quiz from a theme page; `routes.ts` owns the
  query key and anchors.

Keeping marketing copy server-rendered is what makes the page indexable: the
Arabic home page ships ~500 words of visible text plus five JSON-LD graphs,
instead of an empty client shell.

## Quiz flow

- The hero action and the rail both go through the store, never through a
  local `useState`. `startModuleQuiz` / `startDailyChallenge` / `startReview`
  refuse to replace an open attempt: they set `pendingStart`, and `GameShell`
  asks one confirmation dialog before starting.
- Opening the module you are already in is a resume, not a restart.
- Answering never advances on a timer. The correction (concept note plus
  explanation) stays on screen, the primary action takes focus, and the user
  continues with a tap or Enter.
- The quiz card's action bar is sticky inside the sheet, so it stays reachable
  when a correction is longer than the phone screen.
- An unknown `?module=` id clears itself from the URL and shows a notice.
- A challenge link (`?challenge=<module>&seed=<n>&beat=<score>`) picks 10
  questions and shuffles options from a seeded PRNG, so both players see the
  same quiz. The seed and the challenger's score travel in the result and feed
  the comparison banner and the shared link; no server is involved.
- The result card renders a 1080×1080 PNG scorecard with the canvas API,
  including a QR code for the seeded challenge link. The share sheet embeds
  that image for native file sharing where available, otherwise offers the
  download, the challenge link, and platform captions (WhatsApp, Instagram,
  Facebook) with UTM-tagged links.
- Projector mode is a `data-projector` attribute on `<html>`: it forces the
  light scheme and enlarges the quiz type; the choice is stored in
  `zeos-projector`.

## State

One persisted store, `useGameStore` (`src/store/useStore.ts`):

- `points`, `currentStreak`, `bestStreak`, lifetime answered/correct counters;
- level, completed modules, **daily streak**, **mistake bank**, daily result;
- quiz mode and the **in-progress attempt**;
- `lastQuizResult` and onboarding dismissal.

`submitAnswer` applies the pure scoring helper, updates points/streak/mistakes
and the attempt. `advanceOrEnd` moves to the next question or ends the attempt.
`endAttempt` computes the result (accuracy over **answered** questions), marks
the module complete and records the daily result. A daily streak advances once
per local day, on the first answer.

The old `ScoringProvider`, the `xp` currency and the duplicate
`progressStore.ts` are gone. Legacy `zeos-stats` and the v1 game-store shape are
normalized in one `merge`; storage keys keep the historical `zeos-` prefix.
`unlockedPhilosophers` is derived from completed modules, not persisted.

`QuizCard` is mounted with `key={moduleId-index}` and resets its own state per
question. Correct answers auto-advance after 1.4 s; wrong/skipped answers wait
for "التالي" so the concept note and explanation can be read. Time limits and
the bonus live in `quiz-rules.ts`.

## Static-export constraints

These are intentional, not accidental:

- **No `runtime = "edge"` routes.** The OG image is a committed PNG generated by
  `scripts/generate-og.mjs`, because Next cannot render `next/og` without a
  server.
- **No `next headers()` / `redirects()`.** Security and cache headers live in
  `public/_headers`, which Pages applies.
- **No dynamic `sitemap.ts`.** `scripts/generate-seo.mjs` writes
  `robots.txt`, `sitemap.xml` and `llms.txt` into `out/` after the build, from
  the same JSON data the pages use.
- **No image optimisation.** `images.unoptimized` is required by static export;
  icons are plain PNGs.

## PWA and offline behaviour

`out/sw.js` is generated at build from `scripts/sw.template.js`:

- the precache list comes from `locales.json`;
- the cache version comes from the commit SHA (or a local timestamp);
- navigations fall back to the same locale's cached page, then `/`;
- `_next/static/*` is cache-first; other same-origin GETs use
  stale-while-revalidate.

The generated worker is registered only in production. There is no manual
`CACHE_VERSION` bump and no Workbox artifact.

## Design system

The interface is built from one idea: the annotated exam copy. Warm paper, ink
text, and a single red pen for corrections.

- **Tokens** live in `src/app/globals.css`: `paper`, `sheet`, `well`, `ink`,
  `ink-2`, `ink-3`, `rule`, `rule-strong`, `pen`, `correct`, plus `action` and
  `on-action` for buttons. Each token is a `light-dark()` pair, so the theme is
  one `color-scheme` on `<html>` and no component carries a `dark:` variant.
  `--action` is the pen on paper and paper on ink at night.
- **Theme**: follows the device by default. The header control cycles
  system → light → dark, stores the choice in `zeos-theme`, and a small inline
  script applies it before the first paint so a pinned theme never flashes.
  Browsers without `light-dark()` keep the light tokens.
- **Type**: IBM Plex Sans Arabic for the interface, Amiri for Arabic reading
  text (questions, explanations, quotes) and IBM Plex Mono for figures. Latin
  pages keep the interface face for headings; `[dir="rtl"]` switches to Amiri.
  Weights stop at 500, 600 is rare.
- **Primitives** are in `src/components/ui`: `Button` (one control radius,
  disabled steps down to a neutral surface), `Progress` (3px rule moved with
  `transform`), `PenMark` (the tick and the stroke). There is no card primitive:
  `.sheet` is a class, so a surface cannot grow its own padding or shadow.
- **Signature**: the pen mark and the margin rule (`.margin-note`) appear only
  in feedback, worked examples and the result bulletin — never as decoration.
- **Motion**: one `enter` fade-and-rise on a mounted block, colour transitions on
  controls, and the number tween in `useScoreAnimation`. No looping animation,
  no hover scale, no animated layout properties. `framer-motion` was removed.

## Fonts

`next/font/google` self-hosts IBM Plex Sans Arabic, IBM Plex Mono and Amiri at
build time and exposes them as `--font-plex-arabic`, `--font-plex-mono` and
`--font-amiri`. No runtime request to Google.

## Accessibility decisions

- A skip link, `aria-live` feedback in the quiz, `progressbar` semantics for the
  timer, dialog semantics and Escape handling for the modals.
- `prefers-reduced-motion` disables the entrance animation and shortens
  transitions.
- Arabic body text is 15px or larger and captions stop at 13px; letter spacing
  is always zero.
- Entrance animations were removed from server-rendered cards: content must not
  start at `opacity: 0`, otherwise no-JS users and crawlers see blank space.
- `maximumScale` is not set, so pinch-zoom keeps working.
