# Legacy Vercel redirect

`zeos-2bac-philo-trivia.vercel.app` was the original deployment. When the
project was deleted the URL returned `DEPLOYMENT_NOT_FOUND` (404), while Google
still listed it for "zeos philo".

This project reuses the same name so the old URL answers again, with a permanent
redirect to the live site:

- `vercel.json`: `/(.*)` → `https://zeos-philo.pages.dev/$1` (308, path kept)
- `index.html`: fallback meta refresh for anything that skips the config

Deployed once with `vercel link --project zeos-2bac-philo-trivia` and
`vercel deploy --prod`. Quotes and the index will consolidate to the Pages
domain; ask Google to drop the old URL in Search Console → Removals → Outdated
content if it lingers.
