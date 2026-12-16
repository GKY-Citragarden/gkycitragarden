# GKY Citra Garden website (static, Astro)

A static site. Pages are built once; dynamic content (warta, renungan, announcements) is read from gky-api at build time.
Plan: `gky-api/docs/PLAN_WEBSITE.md`. Needs Node 22 or newer.

```bash
npm install
npm run dev             # local preview with reload
npm run build           # build into dist/ with the sample data in data/fixtures/
npm run build:live      # read content from gky-api (GKY_API_BASE, default https://app.gkycitra.com); a failing item falls back to its fixture
npm run build:release   # as build:live, then fail while any [PLACEHOLDER] text is left in a page
npm test                # build, then check links, headings, sitemap and the HTML cleaner
npm run checklist       # after a build: write docs/church-text-needed.md, the list of church text still to supply
```

- `src/pages/`: one `.astro` file per page. `src/pages/[section].astro` makes a "Halaman ini sedang disiapkan" page (not indexed, not in the sitemap) for each menu section without a page of its own.
- `src/data/site.mjs`: address and contacts, the menu (`NAV`) and `SERVICE_TIMES`.
- `src/lib/content.ts`: the content read from gky-api. `src/lib/clean.mjs` cleans admin-written HTML before it goes into a page.
- `src/layouts/`, `src/components/`, `src/styles/global.css`: shared layout and styles. Only a few lines of JavaScript, for the phone menu (it works without them too); no external requests.
- Text in `[SQUARE CAPITALS]` is church text still to be supplied.

Not yet shown, because gky-api has no public endpoint for them: sermons, news and events, gallery, banners. The sermon section appears as soon as `sermons` has items.

## Test site on GitHub Pages

`.github/workflows/pages.yml` builds with live content and publishes on every push to `main`, and daily at 00:15 Jakarta time. In the repository choose Settings > Pages > Source > "GitHub Actions".
