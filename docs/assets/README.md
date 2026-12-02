# Showcase assets

The README hero, the architecture diagram and the screenshots are built from the
app's own design system — same tokens, same fonts, same paper.

| File | Size | What it is |
| --- | --- | --- |
| `hero.png` | 1600×900 | README hero: the wordmark and a marked exam card |
| `architecture.png` | 1600×780 | Build and delivery diagram |
| `screens/landing-desktop.png` | 1440×1000 | The landing page |
| `screens/landing-dark.png` | 1440×1000 | The dark theme |
| `screens/quiz-mobile.png` | 390×844 | A question with its correction |
| `screens/result-mobile.png` | 390×900 | The end-of-quiz bulletin |
| `screens/module-desktop.png` | 1440×1000 | A module page |

## Regenerate

The two drawn assets are HTML so the type is real text, not an image prompt:

```bash
# 1. Build once so out/_next/static/media holds the self-hosted font subsets.
npm run build

# 2. Render each source at its target size (2×, then downscale).
npx playwright screenshot --viewport-size=1600,900 --wait-for-timeout=500 \
  docs/assets/src/hero.html /tmp/hero@2x.png
```

`src/fonts.css` and `src/fonts/` are the same Amiri, IBM Plex Sans Arabic and
IBM Plex Mono subsets the app ships, copied out of the build. Screenshots are
captured from the live site at 2× with the browser at the listed viewport.
