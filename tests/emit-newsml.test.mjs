import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { validateOutput } from "newsmlg2";

const POSTS_DIR = "src/pages/blog";
const OUT_DIR = "dist/news-data";
const BASE_URL = "https://www.logifos.org";
const DATED_POST_RE = /^(\d{4}-\d{2}-\d{2})-(.+)\.(md|adoc)$/;

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function getDatedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const [, date, slug] = name.match(DATED_POST_RE);
      return { name, id: `${date}-${slug}` };
    });
}

describe("NewsML-G2 spoke emission", () => {
  it("builds the site and emits a valid, deterministic NewsML-G2 feed", () => {
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });

    // 1. validateOutput returns []
    assert.deepStrictEqual(validateOutput(OUT_DIR), []);

    // 2. One article package per dated post, and one NewsItem per post in newsml.xml
    const posts = getDatedPosts();
    assert.ok(posts.length >= 1, "expected at least one dated post in src/pages/blog");

    const articlesDir = join(OUT_DIR, "articles");
    const emittedPackages = readdirSync(articlesDir).sort();
    assert.deepStrictEqual(
      emittedPackages,
      posts.map((p) => p.id),
    );

    for (const post of posts) {
      assert.ok(existsSync(join(articlesDir, post.id, "newsml.xml")));
      assert.ok(existsSync(join(articlesDir, post.id, "body.md")));
    }

    const feedXml = readFileSync(join(OUT_DIR, "newsml.xml"), "utf8");
    const newsItems = feedXml.match(/<newsItem\b/g) ?? [];
    assert.strictEqual(newsItems.length, posts.length);

    // 3. Every canonical equals https://www.logifos.org/blog/<date>-<slug>
    //    and matching page dist/blog/<date>-<slug>.html exists
    const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    const expectedCanonicals = posts.map((p) => `${BASE_URL}/blog/${p.id}`);
    assert.deepStrictEqual(canonicals.slice().sort(), expectedCanonicals.slice().sort());

    for (const post of posts) {
      assert.ok(
        existsSync(join("dist", "blog", `${post.id}.html`)),
        `missing built page dist/blog/${post.id}.html`,
      );
    }

    // 4. Listing page /blog is built and links every post
    assert.ok(existsSync(join("dist", "blog.html")), "missing built listing page dist/blog.html");
    const blogHtml = readFileSync(join("dist", "blog.html"), "utf8");
    for (const post of posts) {
      assert.ok(
        blogHtml.includes(`href="/blog/${post.id}"`),
        `listing page dist/blog.html does not link /blog/${post.id}`,
      );
    }

    // 5. Re-emitting produces byte-identical output (determinism)
    const beforeFiles = walkFiles(OUT_DIR);
    const beforeBytes = new Map(beforeFiles.map((f) => [f, readFileSync(f)]));

    execFileSync("node", ["scripts/emit-newsml.mjs"], { stdio: "inherit" });

    const afterFiles = walkFiles(OUT_DIR);
    assert.deepStrictEqual(afterFiles, beforeFiles);
    for (const f of afterFiles) {
      assert.strictEqual(
        Buffer.compare(beforeBytes.get(f), readFileSync(f)),
        0,
        `non-deterministic output in ${f}`,
      );
    }
  });

  it("excludes internal network-membership posts and serves the product launch post", () => {
    const internalPostRe = /newsml-g2-feed|(?:joins|publishes|launches)\s+the\s+NewsML-G2\s+feed/i;

    const posts = getDatedPosts();
    for (const post of posts) {
      assert.doesNotMatch(post.id, /newsml-g2-feed/i);
      const raw = readFileSync(join(POSTS_DIR, post.name), "utf8");
      assert.doesNotMatch(raw, internalPostRe);
    }

    assert.ok(!existsSync(join("dist", "blog", "2026-12-09-newsml-g2-feed.html")));
    assert.ok(!existsSync(join(OUT_DIR, "articles", "2026-12-09-newsml-g2-feed")));

    const feedXml = readFileSync(join(OUT_DIR, "newsml.xml"), "utf8");
    assert.doesNotMatch(feedXml, internalPostRe);

    const headlineMatch = feedXml.match(/<headline>([^<]+)<\/headline>/);
    const descriptionMatch = feedXml.match(/<description>([^<]+)<\/description>/);
    assert.ok(headlineMatch && headlineMatch[1].includes("Logifos"), "feed headline should introduce Logifos");
    assert.ok(
      descriptionMatch && /math formula engine/i.test(descriptionMatch[1]),
      "feed description should describe the product",
    );

    const blogHtml = readFileSync(join("dist", "blog.html"), "utf8");
    assert.doesNotMatch(blogHtml, internalPostRe);
    assert.ok(blogHtml.includes(headlineMatch[1]), "blog listing should show the launch post title");
    assert.ok(blogHtml.includes(descriptionMatch[1]), "blog listing should show the launch post description");

    const postHtml = readFileSync(join("dist", "blog", "2026-12-09-introducing-logifos.html"), "utf8");
    assert.match(postHtml, /math formula engine/i);
  });

  it("folds the Logifos 0.1 release-notes posts into the digest and redirects each old URL to its anchor", async () => {
    // A per-version post folded into a digest moves to src/content/blog-archive/
    // — outside the blog glob, so it stops building, listing and feeding. Its
    // published URL is still forever: every archived post must redirect to an
    // anchor the digest carries, the built stub must keep the fragment, and the
    // listing and sitemap must no longer name it.
    const { default: astroConfig } = await import("../astro.config.mjs");
    const redirects = astroConfig.redirects ?? {};
    const archiveDir = "src/content/blog-archive";
    const archived = readdirSync(archiveDir)
      .filter((name) => DATED_POST_RE.test(name))
      .sort();
    assert.ok(archived.length > 0, "expected archived posts in src/content/blog-archive");

    const live = new Set(readdirSync(POSTS_DIR));
    const blogHtml = readFileSync(join("dist", "blog.html"), "utf8");
    const sitemapXml = readFileSync(join("dist", "sitemap-0.xml"), "utf8");
    for (const name of archived) {
      const slug = name.replace(/\.(md|adoc)$/, "");
      assert.ok(!live.has(name), `${name} is both live and in the blog directory`);
      const target = redirects[`/blog/${slug}`];
      assert.ok(target, `${name} has no redirect from /blog/${slug}`);
      const [path, anchor] = target.split("#");
      assert.ok(anchor, `${name} redirects without an anchor`);

      const digestSlug = path.replace(/^\/blog\//, "");
      const digestFile = join(POSTS_DIR, `${digestSlug}.md`);
      assert.ok(existsSync(digestFile), `${name} redirects to a post that does not exist (${path})`);
      assert.ok(
        readFileSync(digestFile, "utf8").includes(`id="${anchor}"`),
        `${digestFile} is missing id="${anchor}"`,
      );

      const digestHtml = readFileSync(join("dist", "blog", `${digestSlug}.html`), "utf8");
      assert.ok(digestHtml.includes(`id="${anchor}"`), `built digest page is missing id="${anchor}"`);

      const stubFile = join("dist", "blog", `${slug}.html`);
      assert.ok(existsSync(stubFile), `missing built redirect stub dist/blog/${slug}.html`);
      const stub = readFileSync(stubFile, "utf8");
      assert.ok(
        stub.includes(`<meta http-equiv="refresh" content="0;url=${target}">`),
        `dist/blog/${slug}.html does not meta-refresh to ${target}`,
      );
      assert.ok(
        stub.includes(`href="${target}"`),
        `dist/blog/${slug}.html has no link carrying the anchor (${target})`,
      );

      assert.ok(!blogHtml.includes(`href="/blog/${slug}"`), `blog listing still links the folded post /blog/${slug}`);
      assert.ok(!sitemapXml.includes(`/blog/${slug}<`), `sitemap still lists the folded post /blog/${slug}`);
    }
  });
});
