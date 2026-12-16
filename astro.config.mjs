import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/data/site.mjs';
import { applyBase } from './scripts/apply-base.mjs';

const base = process.env.GKY_BASE ?? '/';

export default defineConfig({
  site: SITE.baseUrl,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({ filter: (page) => !page.endsWith('/404/') }),
    applyBase(base),
  ],
});
