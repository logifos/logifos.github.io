import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.logifos.org',
  output: 'static',
  build: { format: 'file' },
  integrations: [sitemap()],
});
