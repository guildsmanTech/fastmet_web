import {describe, expect, it} from "vitest";
import {blogPostPage, pages} from "@/constants/pageMetadata";
import {hasMetadataBlock, pageHeadTags, withPageHead} from "@/lib/pageHead";

const shell = `<html><head>
    <!-- page-metadata:start -->
    <!-- placeholder -->
    <!-- page-metadata:end -->
    <!-- meta-pixel:start --><script>fbq("init")</script><!-- meta-pixel:end -->
  </head><body>
    <!-- meta-pixel:start --><noscript><img src="https://www.facebook.com/tr" /></noscript><!-- meta-pixel:end -->
    <div id="root"></div>
  </body></html>`;

describe("page head tags", () => {
  it("gives an indexed page a canonical URL, preview tags and its structured data", () => {
    const html = withPageHead(shell, pages.home);

    expect(html).toContain('<title data-page-static>FastMet – Fast &amp; Reliable On-Demand Delivery in Greater Manila</title>');
    expect(html).toContain('<link data-page-static rel="canonical" href="https://fastmet.com.ph/" />');
    expect(html).toContain('name="robots" content="index, follow, max-image-preview:large"');
    expect(html).toContain('property="og:url" content="https://fastmet.com.ph/"');
    expect(html).toContain('property="og:image" content="https://fastmet.com.ph/og-image.png"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html.match(/application\/ld\+json/g)).toHaveLength(2);
    expect(html).toContain("fbq(");
    expect(html).not.toContain("placeholder");
  });

  it("keeps the markers so the middleware can fill the block again", () => {
    const once = withPageHead(shell, pages.about);
    const twice = withPageHead(once, pages.blog);

    expect(hasMetadataBlock(twice)).toBe(true);
    expect(twice).toContain("https://fastmet.com.ph/blog");
    expect(twice).not.toContain("https://fastmet.com.ph/about");
    expect(twice.match(/<title/g)).toHaveLength(1);
  });

  it("marks hidden pages noindex without a canonical URL", () => {
    const tags = pageHeadTags(pages.subscriptionResult);

    expect(tags).toContainEqual({tag: "meta", attr: "name", key: "robots", content: "noindex, nofollow, noarchive"});
    expect(tags.some((tag) => tag.tag === "link")).toBe(false);
    expect(tags.some((tag) => tag.tag === "meta" && tag.key === "og:url")).toBe(false);
  });

  it.each([pages.track, pages.appView])("removes the Meta Pixel from $path", (page) => {
    const html = withPageHead(shell, page);

    expect(html).not.toContain("fbq(");
    expect(html).not.toContain("facebook.com/tr");
    expect(html).toContain('<div id="root"></div>');
  });

  it("keeps the Meta Pixel on hidden pages without tokens", () => {
    expect(withPageHead(shell, pages.subscription)).toContain("fbq(");
  });

  it("escapes admin-written blog text in attributes and structured data", () => {
    const html = withPageHead(
      shell,
      blogPostPage({
        title: `Rates "up" <script>alert(1)</script> $& $1`,
        slug: "rates-up",
        excerpt: "Fees & more",
        heroImage: "https://res.cloudinary.com/x/hero.jpg",
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-02T00:00:00.000Z",
      }),
    );

    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("Rates &quot;up&quot; &lt;script&gt;alert(1)&lt;/script&gt; $&amp; $1 | FastMet Blog");
    expect(html).toContain('"headline":"Rates \\"up\\" \\u003cscript>alert(1)\\u003c/script> $& $1"');
    expect(html).toContain('content="Fees &amp; more"');
    expect(html).toContain('property="og:type" content="article"');
    expect(html).toContain('property="article:modified_time" content="2026-12-02T00:00:00.000Z"');
    expect(html).toContain('href="https://fastmet.com.ph/blog/rates-up"');
  });

  it("refuses HTML without a page-metadata block", () => {
    expect(() => withPageHead("<html></html>", pages.about)).toThrow("page-metadata");
  });
});
