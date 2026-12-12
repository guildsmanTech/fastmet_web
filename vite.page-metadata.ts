import type {Plugin} from "vite";
import {generatedPages, pages} from "./src/constants/pageMetadata";
import {withPageHead} from "./src/lib/pageHead";

// Writes each page's title, description and preview tags into its own HTML
// file (`<path>/index.html`), so link previews and crawlers that don't run
// JavaScript see them. vercel.json serves those files at the page URLs.
// Blog posts are handled at request time by middleware.ts.

const fileFor = (path: string) => `${path.slice(1)}/index.html`;

// Same matching as vercel.json's rewrites, so `npm run preview` serves what
// production serves.
function generatedFileFor(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  const page = generatedPages.find(
    (candidate) => path === candidate.path || (candidate.subpaths && path.startsWith(`${candidate.path}/`)),
  );
  return page && fileFor(page.path);
}

export function pageMetadata(): Plugin {
  return {
    name: "fastmet-page-metadata",
    transformIndexHtml: (html) => withPageHead(html, pages.home),
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const file = generatedFileFor(url.pathname);
        if (file) req.url = `/${file}${url.search}`;
        next();
      });
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          this.error("The page metadata needs Vite's generated index.html.");
        }
        for (const page of generatedPages) {
          this.emitFile({type: "asset", fileName: fileFor(page.path), source: withPageHead(index.source, page)});
        }
      },
    },
  };
}
