<div align="center">
  <img src="docs/assets/hero.png" alt="رحلة الفيلسوف — an Arabic exam card with a marked answer, on warm paper" width="100%" />
</div>

<h1 align="center">رحلة الفيلسوف · Philosopher's Journey</h1>

<p align="center">
  Free, offline-first revision for the Moroccan bac philosophy exam.<br />
  <b>349 questions · 7 modules · 3 levels</b> · an explanation after every answer · daily challenge · mistake bank.
</p>

<p align="center">
  <a href="https://zeos-philo.pages.dev"><b>Open the app →</b></a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="https://github.com/zeos-tech/-zeos-2bac-philo-trivia/issues">Issues</a>
</p>

<p align="center">
  <a href="https://github.com/zeos-tech/-zeos-2bac-philo-trivia/actions/workflows/deploy.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/zeos-tech/-zeos-2bac-philo-trivia/deploy.yml?style=for-the-badge&label=deploy&labelColor=1c1a17&color=2f6b4f" /></a>
  <img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-1c1a17?style=for-the-badge&labelColor=1c1a17&color=b03a2c" />
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-1c1a17?style=for-the-badge&labelColor=1c1a17" />
  <img alt="Arabic RTL" src="https://img.shields.io/badge/Arabic-RTL-1c1a17?style=for-the-badge&labelColor=b03a2c" />
</p>

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

## Why it exists

Philosophy is compulsory in the Moroccan bac, and most revision material is
paid, locked inside a school platform, or buried in PDFs. This is a small,
installable quiz that turns the curriculum into questions you can answer on a
phone, with the correction written next to the answer. It collects nothing and
has no account.

## Screens

<p align="center">
  <img src="docs/assets/screens/quiz-mobile.png" width="300" alt="A question with a marked answer and the explanation in the margin" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/assets/screens/result-mobile.png" width="300" alt="The end-of-quiz bulletin with the mark, the review list and the weakest concept" />
</p>

<p align="center">
  <sub>Answering &nbsp;·&nbsp; The bulletin</sub>
</p>

<p align="center">
  <img src="docs/assets/screens/module-desktop.png" width="100%" alt="A module page: overview, question distribution, worked examples with explanations" />
</p>

<details>
<summary>Dark mode</summary>
<br />
<img src="docs/assets/screens/landing-dark.png" width="100%" alt="The same interface in the dark theme" />
</details>

## What is inside

- **349 questions** over 7 modules and 3 levels (tronc commun, 1re and 2e bac).
- **An explanation after every answer**, right or wrong, in the margin. The
  quiz waits for you; it never auto-advances past the correction.
- **Daily challenge**: 10 questions, the same for everyone that day, with a real
  daily streak.
- **Mistake bank**: a wrong answer is stored locally and can be replayed as its
  own quiz; answering it correctly removes it.
- **Resume**: an interrupted quiz is persisted; one confirmation protects it if
  you start something else.
- **Challenge a friend**: every module result builds a link carrying a seed and
  the score (`?challenge=…&seed=…&beat=…`); both players get the same 10
  questions in the same option order, and the bulletin says who won. No backend.
- **Share card**: the result generates a 1080×1080 PNG with the score, module,
  site address and a QR code to the challenge link. The share sheet offers the
  image with native file sharing on phones, a copyable challenge link, and
  ready-to-post captions for WhatsApp, Instagram and Facebook with UTM-tagged
  links.
- **Projector mode**: larger type and a forced light scheme for a teacher
  projecting a quiz to a class.
- **Study mode**: no timer, no speed bonus.
- **Focus mode**: while a quiz or its bulletin is open, the marketing page steps
  aside and the sheet is the only thing on screen.
- **Offline-first**: a PWA with a hand-written service worker.
- **Arabic RTL** throughout, with `/fr/` and `/en/` overview pages for teachers
  and families (indexable, with hreflang and JSON-LD).
- **No account, no server, no tracking cookies.** Progress lives in
  `localStorage`.

## Shortcuts and modes

<div align="center">

| Key | Action |
| :---: | :---: |
| <kbd>1</kbd>–<kbd>4</kbd> | Select an answer |
| <kbd>Enter</kbd> | Confirm, then continue to the next question |
| <kbd>Esc</kbd> | Close a dialog |

</div>

<div align="center">

| Mode | Timer | Speed bonus | For |
| :---: | :---: | :---: | :---: |
| Timed | 20s per question (18s ≤25, 15s >25), +3s for a correct answer | Yes | Exam pace |
| Study | None | No | Calm revision |

</div>

## How it works

<img src="docs/assets/architecture.png" width="100%" alt="Content manifests are validated at build time, exported by Next.js, shipped by GitHub Actions to Cloudflare Pages; the browser owns the state" />

There is no backend. `next build` emits a static `out/`, GitHub Actions audits
and builds it, and Cloudflare Pages serves it from the edge. The quiz state is
one Zustand store persisted to `localStorage`; the only server-side work is done
once, at build time, by the content and SEO scripts.

<details>
<summary>Editable diagram (Mermaid)</summary>

```mermaid
flowchart LR
  data["data manifests<br/>levels · locales · site"] --> build["Next.js static export<br/>RTL · JSON-LD · sitemap · SW"]
  build --> ci["GitHub Actions<br/>audit → typecheck → lint → build"]
  ci --> pages["Cloudflare Pages<br/>CDN · HSTS · CSP"]
  pages --> browser["Browser<br/>Zustand + localStorage"]
```

</details>

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:3000
```

Node.js 22. `npm run build` runs the static export, the SEO and service-worker
generators, and the content check (it fails if any question lacks an
explanation).

<div align="center">

| Script | What it does |
| :---: | :---: |
| `npm run dev` | Development server |
| `npm run build` | Static export + SEO, service worker, content check |
| `npm run preview` | Serves `out/` locally |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run og` | Regenerates `public/og.png` |
| `npm run deploy` | `wrangler pages deploy out` |

</div>

## Project layout

```text
src/
  app/
    (ar)/                 Arabic app at /  (own <html lang="ar-MA" dir="rtl">)
    (fr)/fr/  (en)/en/    Overview pages, indexable, with hreflang
    (ar)/[level]/[module]/  Module pages, e.g. /2bac/human-condition/
  components/
    game/                 Quiz session, dashboard rail, level browser, focus mode
    quiz/                 Options, timer, margin feedback
    site/                 Header, hero, curriculum, FAQ, footer
    ui/                   Button, Progress, PenMark, ConfirmDialog, GitHubMark
  data/                   Manifests (levels, locales, site) + curriculum banks
  data/explanations/      One explanation for every question
  i18n/                   Locale config and all site copy
  lib/                    Curriculum, scoring, daily challenge, SEO, JSON-LD
  store/                  One Zustand store, persisted
scripts/
  generate-seo.mjs        robots.txt, sitemap.xml, llms.txt, manifest
  generate-sw.mjs         Service worker with a build-versioned cache
  generate-og.mjs         public/og.png (1200×630) rendered from SVG
  check-content.mjs       349/349 explanations, no orphans, no dead banks
```

Each locale has its own root layout so `lang` and `dir` are correct in the
server-rendered HTML.

## Curriculum data

Each bank is an array of modules with concepts, questions and a philosopher:

```json
{
  "id": "human-condition",
  "title": "الوضع البشري",
  "concepts": [{ "id": "person", "name": "الشخص", "description": "…" }],
  "quiz": [
    { "id": "q1", "question": "…", "options": ["…"], "correctAnswer": 1, "category": "الشخص" }
  ]
}
```

`src/lib/curriculum.ts` is the only place that aggregates the banks. Counts on
the site, the sitemap, `llms.txt`, the OG card and the module pages all derive
from it, so adding questions updates everything after one build. Adding a module
also creates its page automatically.

## Design

The interface is the annotated exam copy: warm paper, ink, a numbered margin and
one red pen.

- **Tokens** live in `src/app/globals.css` (`paper`, `sheet`, `well`, `ink`,
  `ink-2`, `ink-3`, `rule`, `pen`, `correct`) as `light-dark()` pairs, so the
  theme is one `color-scheme` on `<html>`.
- **Theme**: follows the device by default; the header control pins light or
  dark, persists the choice, and is applied before first paint.
- **Type**: IBM Plex Sans Arabic for the interface, Amiri for questions and
  explanations, IBM Plex Mono for figures.
- **Signature**: the ink tick and the pen stroke, drawn only in feedback and the
  bulletin.

## Deploy

Static export to Cloudflare Pages, deployed by GitHub Actions on every push to
`main`. The canonical origin comes from the `SITE_URL` repository variable, so a
domain change is one variable plus a rebuild. Full steps:
[docs/DEPLOY-CLOUDFLARE.md](docs/DEPLOY-CLOUDFLARE.md).

<details>
<summary>Environment variables</summary>

<div align="center">

| Variable | Default | Purpose |
| :---: | :---: | :---: |
| `NEXT_PUBLIC_SITE_URL` | `https://zeos-philo.pages.dev` | Canonical URL, sitemap, robots, OG, JSON-LD |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | unset | Optional Cloudflare Web Analytics beacon |

</div>

`NEXT_PUBLIC_SITE_URL` is inlined at build time; changing domains is one
variable plus a rebuild.

</details>

## Security and privacy

- No backend, no database, no secrets in the client; everything ships as static
  files.
- CSP, HSTS, `nosniff`, `frame-ancestors 'none'`, immutable asset caching
  (`public/_headers`).
- `npm audit --omit=dev --audit-level=high` runs in CI before every deploy.
- Secret scanning and push protection are enabled on the repository; `main` is
  protected against force pushes and deletion.
- See [SECURITY.md](SECURITY.md) for reporting.

## Content and sources

Questions, options and answer keys were written for this project from the
Moroccan philosophy programme; the explanations were written per question and
the 2BAC set has been audited ([reports](docs/reviews/)). No textbook, exam
paper or third-party page is redistributed. Full provenance:
[`docs/CONTENT-SOURCES.md`](docs/CONTENT-SOURCES.md) and the public
[`/sources/`](https://zeos-philo.pages.dev/sources/) page.

## Licence

MIT — see [LICENSE](LICENSE). Questions are written for this project from the
curriculum; the interface and code are free to reuse.
