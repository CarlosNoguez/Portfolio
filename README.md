# Carlos Noguez · Portfolio

Personal site of Carlos Noguez, Software Engineer (Product & Forward Deployed),
in English and Spanish: a home page and two case studies (Eight and SeBox).

Live: <https://carlosnoguez.github.io/Portfolio/> · ES: <https://carlosnoguez.github.io/Portfolio/es/>

## Stack

- [Astro](https://astro.build) 7, static output, served under `/Portfolio/` on GitHub Pages
- MDX content collections for the case studies (`src/content/work/{en,es}/`)
- Plain CSS with design tokens (`src/styles/`), self-hosted variable fonts (Fontsource)
- View Transitions (`ClientRouter`), `@astrojs/sitemap`
- Playwright + axe-core for end-to-end and accessibility tests, `node:test` content guard

Requires Node 22.23.4 or newer.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:4321/Portfolio/` |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serves `dist/` locally |
| `npm run check` | `astro check` (types and templates) |
| `npm run test:e2e` | Playwright tests against the built site (run `build` first) |
| `npm run test:content` | Content guard over `dist/` (nothing private gets published) |
| `npm run og:generate` | Re-renders the social cards into `public/og/` (commit the PNGs) |

First run of the e2e tests: `npx playwright install chromium` (system Chrome at
`/usr/bin/google-chrome` is used when present).

## Layout

```
src/
  pages/            routes: /, /es/, /work/<slug>/, /es/work/<slug>/
  layouts/Base.astro  <head> (SEO, Open Graph, hreflang), header, footer
  components/       home sections, product worlds, case-study parts, diagrams
  content/work/     case studies (MDX, one file per language)
  i18n/             UI strings and path helpers
public/             static files (CV, favicon, robots.txt, og/ cards)
scripts/og.mjs      social card generator
tests/              e2e/ (Playwright) and content-guard.test.mjs
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: `npm ci`, `npm run build`, `npm run check`, `npm run test:content`,
then uploads `dist/` to GitHub Pages (Settings → Pages → Source: GitHub Actions).
Pull requests and other branches run `.github/workflows/pr-checks.yml`: build,
`astro check`, content guard, Playwright, and an informative Lighthouse run.

## License

The code is MIT, see [LICENSE](LICENSE). The content is not: the portrait, the CV, the product screenshots and the case-study text are © Carlos Noguez, all rights reserved.
