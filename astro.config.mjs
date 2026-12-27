import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The Logifos 0.1 release train (0.1.25–0.1.41) was folded into one digest
// post, per the news editorial policy. The per-version notes live in
// src/content/blog-archive/ (outside the blog glob, so they no longer build,
// list or feed); each old URL redirects to its anchor in the digest. Astro
// emits a static stub page at the old path with the fragment intact in both
// the meta refresh and the link.
const DIGEST = '/blog/2026-12-28-logifos-0-1-release-train';
const trainRedirects = {
  '/blog/2026-12-19-logifos-0-1-25-the-iso-80000-profile-renders': `${DIGEST}#v0-1-25`,
  '/blog/2026-12-19-logifos-0-1-27-katex-through-the-conversion-boundary': `${DIGEST}#v0-1-27`,
  '/blog/2026-12-20-logifos-0-1-30-bundled-wasm-artifact': `${DIGEST}#v0-1-30`,
  '/blog/2026-12-20-logifos-0-1-31-typed-results-across-runtimes': `${DIGEST}#v0-1-31`,
  '/blog/2026-12-21-logifos-0-1-32-batch-latex-accessibility': `${DIGEST}#v0-1-32`,
  '/blog/2026-12-22-logifos-0-1-33-wheels-and-ractors': `${DIGEST}#v0-1-33`,
  '/blog/2026-12-23-logifos-0-1-34-ruby-4-1': `${DIGEST}#v0-1-34-ruby-4-1`,
  '/blog/2026-12-23-logifos-0-1-34-typed-api-batch-and-contracts': `${DIGEST}#v0-1-34-typed-api`,
  '/blog/2026-12-26-logifos-0-1-41-ruby-4-1-0': `${DIGEST}#v0-1-41`,
};

export default defineConfig({
  site: 'https://www.logifos.org',
  output: 'static',
  build: { format: 'file' },
  integrations: [sitemap()],
  redirects: trainRedirects,
});
