import rss from "@astrojs/rss";
import type { APIContext } from "astro";

interface PostFrontmatter {
  title: string;
  date: string;
  description: string;
  draft?: boolean;
}

interface PostModule {
  frontmatter: PostFrontmatter;
}

const BASE_URL = "https://www.logifos.org";

// Same glob as src/pages/blog/index.astro: the live dated posts, excluding
// drafts. The folded release-train posts live in src/content/blog-archive/
// (outside this directory) and redirect at their old paths; they are not feed
// items.
const modules = import.meta.glob<PostModule>(
  "./blog/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-*.md",
  { eager: true },
);

export async function GET(context: APIContext) {
  const posts = Object.entries(modules)
    .map(([file, mod]) => {
      const slug = file.replace(/^\.\/blog\//, "").replace(/\.md$/, "");
      return {
        slug,
        title: mod.frontmatter.title,
        description: mod.frontmatter.description,
        date: mod.frontmatter.date,
        draft: mod.frontmatter.draft,
      };
    })
    .filter((post) => !post.draft)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug),
    )
    .map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: new Date(post.date),
      // Extensionless built URL, matching the page and its canonical.
      link: `${BASE_URL}/blog/${post.slug}`,
    }));

  return rss({
    title: "Logifos blog",
    description: "Dated project updates and announcements from Logifos.",
    site: context.site ?? BASE_URL,
    items: posts,
  });
}
