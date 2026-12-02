# Content sources and provenance

This file records where the content comes from, so the claim can be checked
rather than asserted. The public version of it is `/sources/`.

## What ships

| Layer | Author | Notes |
| --- | --- | --- |
| Curriculum axes and concepts | Moroccan philosophy programme | Used as reference; no official document is redistributed |
| Questions, options, answer keys | Othmane Seffar (project author) | Written for this project from the programme axes; not copied from past exams |
| Explanations | Written for this project, one per question | Derived from the question stem, its options, the key and the axis; audited for 2BAC |
| Interface, code, design | ZEOS | MIT |

No textbook, PDF, exam paper or third-party web page is stored in this
repository or served by the site.

## How the explanations were written

Each explanation answers one question: *why is the marked option right?* It is
written from:

1. the question stem,
2. its four options,
3. the marked correct answer,
4. the module's axis and concept.

Constraints, enforced by `scripts/check-content.mjs` at build time:

- 20–420 characters, Arabic only (no Latin letters);
- no repetition of the question, no invented quotations;
- every question has one, and no orphan entries exist.

They are not scraped and not machine-translated from another language.

## Review history

- A second-pass audit of the 2BAC explanations is documented in
  [`docs/reviews/`](reviews/): what was checked, what was corrected, what was
  flagged.
- Corrections are made in the JSON data, so no code change is needed.
- The 1BAC and tronc commun explanations have not had that second pass.

## Reporting an error

Open an issue on the repository with the module, the question id and what is
wrong. Content fixes are data-only and ship with the next deploy.

## Licence

MIT, code and content. The fonts are Amiri and IBM Plex, both under the SIL Open
Font Licence.
