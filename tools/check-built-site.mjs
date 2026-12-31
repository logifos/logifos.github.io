import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

const root = new URL('../dist/', import.meta.url);
const origin = 'https://logifos.github.io';
const text = (node) => node.nodeName === '#text'
  ? node.value
  : (node.childNodes ?? []).map(text).join(' ');
const visible = (node) => text(node).replace(/\s+/g, ' ').trim();
const attributes = (node) => Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));

function descendants(node) {
  return [node, ...(node.childNodes ?? []).flatMap(descendants)];
}

const pages = new Map();
const legalPages = ['privacy.html', 'terms.html'];
const expectedPages = ['accessibility.html', 'api.html', 'architecture.html', 'benchmarks.html', 'compare.html', 'configuration.html', 'conformance.html', 'index.html', 'install.html', 'migration.html', 'playground.html', 'privacy.html', 'quickstart.html', 'refusals.html', 'scoreboard.html', 'status.html', 'terms.html', 'use-cases.html', 'why.html'];
const navPages = expectedPages.filter((name) => name !== 'index.html' && !legalPages.includes(name));
const filenames = (await readdir(root)).filter((name) => name.endsWith('.html') && name !== 'blog.html' && name !== '404.html').sort();
assert.deepEqual(filenames, expectedPages, 'expected documentation pages');
for (const filename of filenames) {
  const errors = [];
  const document = parse(await readFile(new URL(filename, root), 'utf8'), {
    onParseError: (error) => errors.push(error.code),
  });
  assert.deepEqual(errors, [], `${filename}: HTML parse errors`);
  const nodes = descendants(document);
  const ids = nodes.flatMap((node) => attributes(node).id ? [attributes(node).id] : []);
  assert.equal(new Set(ids).size, ids.length, `${filename}: duplicate IDs`);
  for (const tag of ['h1', 'main', 'title']) {
    assert.equal(nodes.filter((node) => node.tagName === tag).length, 1, `${filename}: expected one ${tag}`);
  }
  const head = nodes.find((node) => node.tagName === 'head');
  assert.ok(head, `${filename}: missing head`);
  const headNodes = descendants(head);
  const headMeta = (key, value) => attributes(headNodes.find((node) => node.tagName === 'meta' && attributes(node)[key] === value) ?? {});
  const expectedCanonical = filename === 'index.html'
    ? 'https://www.logifos.org/'
    : `https://www.logifos.org/${filename.replace(/\.html$/, '')}`;
  const canonicalLinks = headNodes.filter((node) => node.tagName === 'link' && attributes(node).rel === 'canonical');
  assert.equal(canonicalLinks.length, 1, `${filename}: expected one canonical link`);
  assert.equal(attributes(canonicalLinks[0]).href, expectedCanonical, `${filename}: canonical`);
  assert.equal(headMeta('property', 'og:url').content, expectedCanonical, `${filename}: og:url`);
  assert.equal(headMeta('property', 'og:type').content, 'website', `${filename}: og:type`);
  assert.equal(headMeta('property', 'og:site_name').content, 'Logifos', `${filename}: og:site_name`);
  assert.equal(headMeta('property', 'og:title').content, visible(nodes.find((node) => node.tagName === 'title')), `${filename}: og:title`);
  assert.equal(headMeta('property', 'og:description').content, headMeta('name', 'description').content, `${filename}: og:description`);
  assert.equal(headMeta('name', 'twitter:card').content, 'summary', `${filename}: twitter:card`);
  assert.ok(headNodes.some((node) => node.tagName === 'link' && attributes(node).rel === 'alternate'
    && attributes(node).type === 'application/rss+xml' && attributes(node).href === '/rss.xml'), `${filename}: missing RSS alternate link`);
  const jsonLd = headNodes
    .filter((node) => node.tagName === 'script' && attributes(node).type === 'application/ld+json')
    .map((node) => JSON.parse(text(node).trim()));
  const website = jsonLd.find((entry) => entry['@type'] === 'WebSite');
  assert.ok(website, `${filename}: missing WebSite JSON-LD`);
  assert.equal(website.name, 'Logifos', `${filename}: WebSite JSON-LD name`);
  assert.equal(website.url, 'https://www.logifos.org', `${filename}: WebSite JSON-LD url`);
  const notice = nodes.find((node) => attributes(node).id === 'bootstrap-notice');
  assert.ok(notice, `${filename}: missing status notice`);
  assert.match(visible(notice), /Released\./, `${filename}: missing release status`);
  assert.doesNotMatch(visible(notice), /0\.1\.\d+/, `${filename}: status notice must not carry version numbers`);
  assert.ok(descendants(notice).some((node) => node.tagName === 'a' && attributes(node).href === '/status.html'), `${filename}: status notice must link the status page`);
  assert.doesNotMatch(visible(notice), /Scaffold stage|Rendering is unavailable|Nothing is released/, `${filename}: stale scaffold limitation`);
  const nav = nodes.find((node) => node.tagName === 'nav');
  for (const target of navPages) {
    assert.ok(descendants(nav).some((node) => attributes(node).href === `/${target}`), `${filename}: missing navigation to ${target}`);
  }
  const footer = nodes.find((node) => node.tagName === 'footer');
  assert.ok(footer, `${filename}: missing footer`);
  assert.match(visible(footer), /© 2026 Ribose Inc\./);
  assert.doesNotMatch(visible(footer), /0\.1\.\d+/, `${filename}: footer must not carry version numbers`);
  assert.ok(descendants(footer).some((node) => node.tagName === 'a'
    && attributes(node).href === '/LICENSE.txt' && visible(node) === 'MIT license'), `${filename}: MIT link`);
  for (const target of legalPages) {
    assert.ok(descendants(footer).some((node) => node.tagName === 'a'
      && attributes(node).href === `/${target}`), `${filename}: missing footer link to ${target}`);
  }
  pages.set(filename, { nodes, ids });
}

const notFoundErrors = [];
const notFoundDocument = parse(await readFile(new URL('404.html', root), 'utf8'), {
  onParseError: (error) => notFoundErrors.push(error.code),
});
assert.deepEqual(notFoundErrors, [], '404.html: HTML parse errors');
const notFoundHead = descendants(notFoundDocument).find((node) => node.tagName === 'head');
assert.ok(notFoundHead, '404.html: missing head');
const notFoundHeadNodes = descendants(notFoundHead);
assert.equal(notFoundHeadNodes.filter((node) => node.tagName === 'link' && attributes(node).rel === 'canonical').length, 0, '404.html: must not carry a canonical link');
assert.ok(notFoundHeadNodes.some((node) => node.tagName === 'meta' && attributes(node).name === 'robots'
  && /(?:^|\s)noindex(?:\s|$)/.test(attributes(node).content ?? '')), '404.html: missing robots noindex');

const postSlugs = (await readdir(new URL('../src/pages/blog/', import.meta.url)))
  .filter((name) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(name))
  .map((name) => name.replace(/\.md$/, ''))
  .sort();
assert.ok(postSlugs.length > 0, 'expected dated blog posts');
for (const slug of postSlugs) {
  const postErrors = [];
  const postDocument = parse(await readFile(new URL(`blog/${slug}.html`, root), 'utf8'), {
    onParseError: (error) => postErrors.push(error.code),
  });
  assert.deepEqual(postErrors, [], `${slug}: HTML parse errors`);
  const postNodes = descendants(postDocument);
  const postHead = postNodes.find((node) => node.tagName === 'head');
  assert.ok(postHead, `${slug}: missing head`);
  const postHeadNodes = descendants(postHead);
  const expectedURL = `https://www.logifos.org/blog/${slug}`;
  const postCanonical = postHeadNodes.find((node) => node.tagName === 'link' && attributes(node).rel === 'canonical');
  assert.equal(attributes(postCanonical ?? {}).href, expectedURL, `${slug}: canonical`);
  const postOgType = postHeadNodes.find((node) => node.tagName === 'meta' && attributes(node).property === 'og:type');
  assert.equal(attributes(postOgType ?? {}).content, 'article', `${slug}: og:type`);
  const postOgUrl = postHeadNodes.find((node) => node.tagName === 'meta' && attributes(node).property === 'og:url');
  assert.equal(attributes(postOgUrl ?? {}).content, expectedURL, `${slug}: og:url`);
  const posting = postHeadNodes
    .filter((node) => node.tagName === 'script' && attributes(node).type === 'application/ld+json')
    .map((node) => JSON.parse(text(node).trim()))
    .find((entry) => entry['@type'] === 'BlogPosting');
  assert.ok(posting, `${slug}: missing BlogPosting JSON-LD`);
  assert.equal(posting.headline, visible(postNodes.find((node) => node.tagName === 'h1')), `${slug}: BlogPosting headline`);
  const source = await readFile(new URL(`../src/pages/blog/${slug}.md`, import.meta.url), 'utf8');
  assert.equal(posting.datePublished, source.match(/^date:\s*"([^"]+)"/m)?.[1], `${slug}: BlogPosting datePublished`);
  assert.equal(posting.url, expectedURL, `${slug}: BlogPosting url`);
  assert.equal(posting.mainEntityOfPage?.['@id'], expectedURL, `${slug}: BlogPosting mainEntityOfPage`);
  assert.ok(posting.description, `${slug}: BlogPosting description`);
  assert.equal(posting.author?.['@type'], 'Organization', `${slug}: BlogPosting author type`);
  assert.equal(posting.author?.name, 'Logifos', `${slug}: BlogPosting author`);
  assert.equal(posting.publisher?.['@type'], 'Organization', `${slug}: BlogPosting publisher type`);
  assert.equal(posting.publisher?.name, 'Logifos', `${slug}: BlogPosting publisher`);
}

const rssXml = await readFile(new URL('rss.xml', root), 'utf8');
assert.equal((rssXml.match(/<item>/g) ?? []).length, postSlugs.length, 'rss.xml: one item per live post');
for (const slug of postSlugs) {
  assert.ok(rssXml.includes(`<link>https://www.logifos.org/blog/${slug}</link>`), `rss.xml: missing ${slug}`);
}

{
  const components = pages.get('status.html').nodes.filter((node) => attributes(node)['data-component']);
  assert.deepEqual(components.map((node) => attributes(node)['data-component']).sort(), ['python', 'ruby', 'rust', 'typescript']);
  for (const node of components) {
    const status = attributes(node)['data-status'];
    assert.ok(['released', 'unpublished'].includes(status), `status.html: unexpected runtime status ${status}`);
    assert.match(visible(node), status === 'released' ? /0\.1\.\d+/ : /Unpublished/);
  }
  assert.equal(components.filter((node) => attributes(node)['data-status'] === 'released').length, 4);
}
const conformance = JSON.parse(await readFile(new URL('../src/data/conformance.json', import.meta.url), 'utf8'));
const profileTotal = conformance.totals['mathjax-stix2/mathjax'];
const notCompared = profileTotal.mathjax_multiline + profileTotal.raster_over_budget
  + (profileTotal.raster_unparsable ?? 0) + (profileTotal.raster_text_fallback ?? 0);
const comparedTotal = profileTotal.both_rendered - notCompared;
const formatNumber = (value) => value.toLocaleString('en-US');
const home = pages.get('index.html');
const homeText = visible({ childNodes: home.nodes });
assert.match(homeText, /Deterministic, MathJax-measured SVG math on the server/);
assert.doesNotMatch(homeText, /0\.1\.\d+/, 'index.html: version numbers belong on the status page');
for (const target of ['/use-cases.html', '/quickstart.html', '/compare.html', '/conformance.html']) {
  assert.ok(home.nodes.some((node) => node.tagName === 'a' && attributes(node).href === target), `index.html: missing audience link to ${target}`);
}
for (const filename of ['index.html', 'why.html', 'compare.html']) {
  const pageText = visible({ childNodes: pages.get(filename).nodes });
  assert.ok(pageText.includes(formatNumber(profileTotal.agreement.at_least_99)), `${filename}: missing the live conformance >=99% count`);
  assert.ok(pageText.includes(formatNumber(comparedTotal)), `${filename}: missing the live conformance compared count`);
  assert.ok(pages.get(filename).nodes.some((node) => node.tagName === 'a' && attributes(node).href === '/conformance.html'), `${filename}: missing conformance link`);
}
const whyText = visible({ childNodes: pages.get('why.html').nodes });
assert.match(whyText, /verifyReceipt/);
assert.match(whyText, /svg_sha256/);
assert.match(whyText, /SSML/);
assert.match(whyText, /logifos\/explorer/);
assert.match(whyText, /wire contract/i);
for (const marker of ['determinism', 'server', 'conformance', 'accessibility', 'contract']) {
  assert.ok(pages.get('why.html').ids.includes(marker), `why.html: missing ${marker}`);
}
const useCasesText = visible({ childNodes: pages.get('use-cases.html').nodes });
for (const marker of ['publishing', 'web', 'pdf', 'accessibility', 'batch']) {
  assert.ok(pages.get('use-cases.html').ids.includes(marker), `use-cases.html: missing ${marker}`);
}
for (const label of ['Publishing and standards pipelines', 'Web, CMS and LMS', 'PDF and document production', 'Accessibility', 'Batch and scale']) {
  assert.ok(useCasesText.includes(label), `use-cases.html: missing ${label}`);
}
const quickstartText = visible({ childNodes: pages.get('quickstart.html').nodes });
for (const marker of ['ruby', 'typescript', 'python', 'rust', 'coming-from']) {
  assert.ok(pages.get('quickstart.html').ids.includes(marker), `quickstart.html: missing ${marker}`);
}
for (const command of ['gem install logifos', 'npm install logifos', 'pip install logifos', 'cargo add logifos']) {
  assert.ok(quickstartText.includes(command), `quickstart.html: missing ${command}`);
}
assert.match(quickstartText, /Logifos::NativeRuntime/);
assert.match(quickstartText, /initialize/);
assert.match(quickstartText, /logifos\.render_mathml/);
assert.match(quickstartText, /api::render_mathml/);
assert.match(quickstartText, /MathJax/);
assert.match(quickstartText, /KaTeX/);
const compareText = visible({ childNodes: pages.get('compare.html').nodes });
for (const engine of ['Logifos', 'MathJax 4', 'KaTeX', 'Temml', 'Typst MathML']) {
  assert.ok(compareText.includes(engine), `compare.html: missing ${engine}`);
}
for (const license of ['Apache-2.0', 'MIT']) {
  assert.ok(compareText.includes(license), `compare.html: missing license ${license}`);
}
assert.match(compareText, /line break/i, 'compare.html: missing the MathJax line-breaking note');
assert.match(compareText, /MathML Core/, 'compare.html: missing the Temml/Typst MathML Core note');
for (const marker of ['comparison', 'reading', 'sources']) {
  assert.ok(pages.get('compare.html').ids.includes(marker), `compare.html: missing ${marker}`);
}
const issueReference = /\b(?:logifos-rs|logifos-ts|logifos-ruby|logifos-py|rs)#\d+/;
for (const filename of ['index.html', 'why.html', 'use-cases.html', 'quickstart.html', 'compare.html']) {
  assert.doesNotMatch(visible({ childNodes: pages.get(filename).nodes }), issueReference, `${filename}: internal issue reference in user-facing prose`);
}
for (const filename of ['why.html', 'use-cases.html', 'quickstart.html']) {
  assert.doesNotMatch(visible({ childNodes: pages.get(filename).nodes }), /0\.1\.\d+/, `${filename}: version numbers belong on the status page`);
}
assert.match(visible({ childNodes: pages.get('architecture.html').nodes.filter((node) => node.tagName === 'main') }), /plurimath/);
for (const [filename, marker] of [
  ['status.html', 'runtime-matrix'], ['api.html', 'operations'],
  ['install.html', 'runtimes'], ['migration.html', 'compatibility'],
]) {
  assert.ok(pages.get(filename).ids.includes(marker), `${filename}: missing ${marker}`);
}
const installText = visible({ childNodes: pages.get('install.html').nodes });
assert.match(installText, /gem install logifos/);
assert.match(installText, /npm install logifos/);
assert.match(installText, /pip install logifos/);
assert.match(installText, /cargo add logifos/);
assert.match(installText, /go test \.\/\.\.\./);
assert.match(installText, /dotnet test Logifos\.sln/);
assert.match(installText, /logifos render formula\.mathml/);
assert.match(installText, /logifos batch formulas\//);
assert.match(installText, /npm ci/);
assert.match(installText, /npm run check:contracts/);
assert.ok(pages.get('install.html').ids.includes('bindings'), 'install.html: missing bindings');
assert.ok(pages.get('install.html').ids.includes('cli'), 'install.html: missing cli');
const playgroundText = visible({ childNodes: pages.get('playground.html').nodes });
assert.match(playgroundText, /Explorer keys on the focused formula: ← and → move between siblings, ↑ goes to the parent, ↓ to the first child, Home to the root, Space speaks the subtree/);
assert.ok(pages.get('playground.html').ids.includes('playground-explorer-status'), 'playground.html: missing explorer status');
assert.ok(pages.get('playground.html').ids.includes('playground-notation'), 'playground.html: missing the notation select');
for (const id of ['playground-receipt', 'playground-verify', 'playground-tamper', 'playground-copy-receipt']) {
  assert.ok(pages.get('playground.html').ids.includes(id), `playground.html: missing ${id}`);
}
assert.match(playgroundText, /Notation/);
// The browser entry bundled from the installed npm package verifies the
// artifact against its own receipt pin, so the pinned artifact URL, the
// package.json dependency, the installed package and the page's stated
// browser-entry version must name the same release; when the artifact URL
// moves, the dependency moves with it. The URL lives in the bundled script
// (a separate module chunk), so it is read from the source page.
const sitePackage = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const playgroundSource = await readFile(new URL('../src/pages/playground.astro', import.meta.url), 'utf8');
const artifactVersion = playgroundSource.match(/logifos@(\d+\.\d+\.\d+)\/vendor\/logifos-wasm/)?.[1];
assert.ok(artifactVersion, 'playground.astro: missing the pinned artifact URL');
assert.equal(artifactVersion, sitePackage.dependencies.logifos, 'playground.astro: the pinned artifact URL and the logifos npm dependency must name the same version');
const installedLogifos = JSON.parse(await readFile(new URL('../node_modules/logifos/package.json', import.meta.url), 'utf8'));
assert.equal(installedLogifos.version, artifactVersion, 'the installed logifos package (the browser entry and its receipt pin) must match the pinned artifact URL');
assert.match(playgroundText, new RegExp(`logifos/browser\\s*,\\s*${artifactVersion.replaceAll('.', '\\.')}\\b`), 'playground.html: the stated browser-entry version must match the pinned artifact');
const accessibilityText = visible({ childNodes: pages.get('accessibility.html').nodes });
assert.match(accessibilityText, /speech-ssml/);
assert.match(accessibilityText, /logifos\/explorer/);
assert.match(accessibilityText, /verifyReceipt/);
for (const marker of ['alt-text', 'narration', 'ssml', 'node-groups', 'explorer', 'receipt']) {
  assert.ok(pages.get('accessibility.html').ids.includes(marker), `accessibility.html: missing ${marker}`);
}
const matrix = pages.get('status.html').nodes.find((node) => node.tagName === 'table');
for (const label of ['Released version', 'Install', 'Transport', 'Output']) {
  assert.ok(descendants(matrix).some((node) => node.tagName === 'th' && visible(node) === label), `runtime matrix: missing ${label}`);
}

const license = await readFile(new URL('../LICENSE.txt', import.meta.url), 'utf8');
assert.match(license, /^MIT License\s+Copyright \(c\) 2026 Ribose Inc\./);
assert.equal(await readFile(new URL('LICENSE.txt', root), 'utf8'), license, 'built MIT notice differs from root notice');

let localLinks = 0;
for (const [filename, page] of pages) {
  for (const node of page.nodes) {
    const attrs = attributes(node);
    for (const href of [attrs.href, attrs.src].filter((value) => value !== undefined)) {
      assert.ok(href, `${filename}: empty URL`);
      const url = new URL(href, `${origin}/${filename}`);
      if (url.origin !== origin) {
        const isCanonical = node.tagName === 'link' && attrs.rel === 'canonical';
        assert.ok((node.tagName === 'a' || isCanonical) && url.protocol === 'https:' && !url.username && !url.password, `${filename}: invalid external link`);
        continue;
      }
      const path = decodeURIComponent(url.pathname).slice(1) || 'index.html';
      const target = new URL(path, root);
      assert.ok(target.href.startsWith(root.href), `${filename}: local URL escapes dist`);
      assert.ok((await stat(fileURLToPath(target))).isFile(), `${filename}: missing ${href}`);
      if (url.hash) {
        assert.ok(pages.get(path)?.ids.includes(decodeURIComponent(url.hash.slice(1))), `${filename}: missing fragment ${href}`);
      }
      localLinks += 1;
    }
  }
}
console.log(`PASS: ${pages.size} built pages, ${postSlugs.length} blog posts with canonical/OG/JSON-LD, RSS feed, released runtimes on status, live conformance numbers, ${localLinks} local links, matching MIT notice`);
