import {useLayoutEffect} from "react";
import {Helmet} from "react-helmet-async";
import type {PageMetadata} from "@/constants/pageMetadata";
import {pageHeadTags, STATIC_TAG_ATTRIBUTE} from "@/lib/pageHead";

// Sets the page's title, description, canonical URL and preview tags.
// Entries live in src/constants/pageMetadata.ts.
export default function PageMeta({page}: Readonly<{page: PageMetadata}>) {
  useLayoutEffect(() => {
    // The HTML from the build or the middleware already has these tags, and
    // React 19 adds Helmet's tags without adopting them. Remove the copies.
    document.querySelectorAll(`[${STATIC_TAG_ATTRIBUTE}]`).forEach((tag) => tag.remove());
  }, []);

  return (
    <Helmet>
      {pageHeadTags(page).map((tag, index) => {
        switch (tag.tag) {
          case "title":
            return <title key="title">{tag.text}</title>;
          case "meta":
            return tag.attr === "name" ? (
              <meta key={`name:${tag.key}`} name={tag.key} content={tag.content} />
            ) : (
              <meta key={`property:${tag.key}`} property={tag.key} content={tag.content} />
            );
          case "link":
            return <link key={`link:${tag.rel}`} rel={tag.rel} href={tag.href} />;
          case "script":
            return (
              <script key={`script:${index}`} type="application/ld+json">
                {JSON.stringify(tag.json)}
              </script>
            );
        }
      })}
    </Helmet>
  );
}
