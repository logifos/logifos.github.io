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
const expectedPages = ['accessibility.html', 'api.html', 'architecture.html', 'benchmarks.html', 'configuration.html', 'conformance.html', 'index.html', 'install.html', 'migration.html', 'playground.html', 'privacy.html', 'refusals.html', 'scoreboard.html', 'status.html', 'terms.html'];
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
  const notice = nodes.find((node) => attributes(node).id === 'bootstrap-notice');
  assert.ok(notice, `${filename}: missing status notice`);
  assert.match(visible(notice), /Released\./, `${filename}: missing release status`);
  assert.match(visible(notice), /0\.1\.\d+/, `${filename}: missing release version`);
  assert.doesNotMatch(visible(notice), /Scaffold stage|Rendering is unavailable|Nothing is released/, `${filename}: stale scaffold limitation`);
  const nav = nodes.find((node) => node.tagName === 'nav');
  for (const target of navPages) {
    assert.ok(descendants(nav).some((node) => attributes(node).href === `/${target}`), `${filename}: missing navigation to ${target}`);
  }
  const footer = nodes.find((node) => node.tagName === 'footer');
  assert.ok(footer, `${filename}: missing footer`);
  assert.match(visible(footer), /© 2026 Ribose Inc\./);
  assert.ok(descendants(footer).some((node) => node.tagName === 'a'
    && attributes(node).href === '/LICENSE.txt' && visible(node) === 'MIT license'), `${filename}: MIT link`);
  for (const target of legalPages) {
    assert.ok(descendants(footer).some((node) => node.tagName === 'a'
      && attributes(node).href === `/${target}`), `${filename}: missing footer link to ${target}`);
  }
  pages.set(filename, { nodes, ids });
}

for (const filename of ['index.html', 'status.html']) {
  const components = pages.get(filename).nodes.filter((node) => attributes(node)['data-component']);
  assert.deepEqual(components.map((node) => attributes(node)['data-component']).sort(), ['python', 'ruby', 'rust', 'typescript']);
  for (const node of components) {
    const status = attributes(node)['data-status'];
    assert.ok(['released', 'unpublished'].includes(status), `${filename}: unexpected runtime status ${status}`);
    assert.match(visible(node), status === 'released' ? /0\.1\.\d+/ : /Unpublished/);
  }
  assert.equal(components.filter((node) => attributes(node)['data-status'] === 'released').length, 4);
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
        assert.ok(node.tagName === 'a' && url.protocol === 'https:' && !url.username && !url.password, `${filename}: invalid external link`);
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
console.log(`PASS: ${pages.size} built pages, released runtimes on home/status, ${localLinks} local links, matching MIT notice`);
