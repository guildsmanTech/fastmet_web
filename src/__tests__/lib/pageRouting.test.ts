import {describe, expect, it} from "vitest";
import vercelConfigText from "../../../vercel.json?raw";
import sitemapText from "../../../public/sitemap.xml?raw";
import {generatedPages, pages, SITE_URL, type PageMetadata} from "@/constants/pageMetadata";

type Rewrite = {source: string; destination: string};
const rewrites = (JSON.parse(vercelConfigText) as {rewrites: Rewrite[]}).rewrites;

describe("generated page routing", () => {
  it.each(generatedPages.map((page) => [page.path, page] as const))(
    "vercel.json serves the generated HTML for %s",
    (path, page) => {
      const source = page.subpaths ? `${path}/:path*` : path;
      expect(rewrites).toContainEqual({source, destination: `${path}/index.html`});
    },
  );

  it("keeps the SPA fallback last", () => {
    expect(rewrites.at(-1)).toEqual({source: "/(.*)", destination: "/"});
  });

  it("has no rewrite for a page that is not generated", () => {
    const destinations = new Set(generatedPages.map((page) => `${page.path}/index.html`));
    for (const {destination} of rewrites.slice(0, -1)) {
      expect(destinations).toContain(destination);
    }
  });
});

describe("sitemap", () => {
  const listed = [...sitemapText.replaceAll(/<!--[\s\S]*?-->/g, "").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, loc]) => loc,
  );

  it("lists exactly the indexed pages", () => {
    const indexed = (Object.values(pages) as PageMetadata[])
      .filter((page) => !page.noindex)
      .map((page) => `${SITE_URL}${page.path}`);

    expect([...listed].sort()).toEqual([...indexed].sort());
  });
});
