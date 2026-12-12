import {
  DEFAULT_IMAGE,
  DEFAULT_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
  type JsonLd,
  type PageMetadata,
} from "../constants/pageMetadata.js";

// Head tags for a page, shared by PageMeta (React) and the HTML written by the
// build and the blog post middleware, so both always carry the same tags.
// Plain relative imports only: the Vite config and the middleware load this.

const INDEX = "index, follow, max-image-preview:large";
const NOINDEX = "noindex, nofollow, noarchive";

// Tags written into the HTML carry this attribute. PageMeta removes them once
// React adds its own, because React 19 doesn't adopt existing head tags.
export const STATIC_TAG_ATTRIBUTE = "data-page-static";

export type HeadTag =
  | {tag: "title"; text: string}
  | {tag: "meta"; attr: "name" | "property"; key: string; content: string}
  | {tag: "link"; rel: string; href: string}
  | {tag: "script"; json: JsonLd};

export function pageHeadTags(page: PageMetadata): HeadTag[] {
  const tags: HeadTag[] = [{tag: "title", text: page.title}];
  const meta = (attr: "name" | "property", key: string, content: string) =>
    tags.push({tag: "meta", attr, key, content});
  const url = `${SITE_URL}${page.path}`;
  const isIndexed = page.noindex !== true;

  if (page.description) meta("name", "description", page.description);
  meta("name", "robots", isIndexed ? INDEX : NOINDEX);
  if (isIndexed) tags.push({tag: "link", rel: "canonical", href: url});

  if (page.description) {
    const image = page.image ?? DEFAULT_IMAGE;
    const imageAlt = page.imageAlt ?? (page.image ? page.title : DEFAULT_IMAGE_ALT);
    meta("property", "og:type", isIndexed && page.article ? "article" : "website");
    meta("property", "og:site_name", SITE_NAME);
    meta("property", "og:locale", "en_PH");
    if (isIndexed) meta("property", "og:url", url);
    meta("property", "og:title", page.title);
    meta("property", "og:description", page.description);
    meta("property", "og:image", image);
    meta("property", "og:image:alt", imageAlt);
    if (isIndexed && page.article) {
      meta("property", "article:published_time", page.article.publishedTime);
      if (page.article.modifiedTime) {
        meta("property", "article:modified_time", page.article.modifiedTime);
      }
    }
    meta("name", "twitter:card", "summary_large_image");
    meta("name", "twitter:title", page.title);
    meta("name", "twitter:description", page.description);
    meta("name", "twitter:image", image);
    meta("name", "twitter:image:alt", imageAlt);
  }

  if (isIndexed) {
    for (const json of page.jsonLd ?? []) tags.push({tag: "script", json});
  }
  return tags;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderTag(tag: HeadTag) {
  const marker = STATIC_TAG_ATTRIBUTE;
  switch (tag.tag) {
    case "title":
      return `<title ${marker}>${escapeHtml(tag.text)}</title>`;
    case "meta":
      return `<meta ${marker} ${tag.attr}="${escapeHtml(tag.key)}" content="${escapeHtml(tag.content)}" />`;
    case "link":
      return `<link ${marker} rel="${escapeHtml(tag.rel)}" href="${escapeHtml(tag.href)}" />`;
    case "script":
      // "<" escaped so text from the admin can't close the script element.
      return `<script ${marker} type="application/ld+json">${JSON.stringify(tag.json).replaceAll("<", "\\u003c")}</script>`;
  }
}

const METADATA_BLOCK = /<!-- page-metadata:start -->[\s\S]*?<!-- page-metadata:end -->/;
const META_PIXEL = /<!-- meta-pixel:start -->[\s\S]*?<!-- meta-pixel:end -->/g;

export function hasMetadataBlock(html: string) {
  return METADATA_BLOCK.test(html);
}

// Replaces the page-metadata block of the built index.html with the page's
// tags. The markers stay, so the middleware can fill the block again.
export function withPageHead(html: string, page: PageMetadata) {
  if (!hasMetadataBlock(html)) {
    throw new Error("The page HTML has no page-metadata block.");
  }
  const tags = pageHeadTags(page).map(renderTag).join("\n    ");
  // A function, so "$" in a title isn't read as a replacement pattern.
  const filled = html.replace(
    METADATA_BLOCK,
    () => `<!-- page-metadata:start -->\n    ${tags}\n    <!-- page-metadata:end -->`,
  );
  return page.noindex && page.noTracking ? filled.replace(META_PIXEL, "") : filled;
}
