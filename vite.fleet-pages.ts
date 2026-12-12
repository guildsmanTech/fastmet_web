import type { Plugin } from "vite";
import { fleetBreadcrumb, fleetLanding, fleetNoindex, fleetPrivateTitles, fleetSite, fleetTerms } from "./src/components/fleet/fleetMetadata";

function meta(name: string, value: string, property = false) {
  return `<meta ${property ? "property" : "name"}="${name}" content="${value}" />`;
}

function publicMetadata({ title, description, image, imageAlt, path }: typeof fleetLanding) {
  const url = fleetSite + path;
  return [
    `<title>${title}</title>`,
    meta("description", description),
    meta("robots", "index, follow"),
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries({
      "og:title": title,
      "og:description": description,
      "og:type": "website",
      "og:url": url,
      "og:image": image,
      "og:image:alt": imageAlt,
      "og:site_name": "FastMet",
      "og:locale": "en_PH",
    }).map(([name, value]) => meta(name, value, true)),
    ...Object.entries({
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt": imageAlt,
    }).map(([name, value]) => meta(name, value)),
    ...(path === fleetLanding.path ? [`<script type="application/ld+json">${JSON.stringify(fleetBreadcrumb)}</script>`] : []),
  ];
}

export function fleetPages(): Plugin {
  return {
    name: "fastmet-fleet-static-metadata",
    apply: (_config, { command, isPreview }) => command === "build" || isPreview === true,
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const path = url.pathname.replace(/\/$/, "");
        const page = path === fleetLanding.path && url.searchParams.get("register") === "1"
          ? "/fleet/register"
          : path;
        if (page === fleetLanding.path || page === fleetTerms.path || page === "/fleet/terms" || Object.hasOwn(fleetPrivateTitles, page)) {
          req.url = `${page}/index.html${url.search}`;
        }
        next();
      });
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          this.error("The Fleet pages require Vite's generated index.html.");
        }
        const shell = index.source.replaceAll(/<!-- meta-pixel:start -->[\s\S]*?<!-- meta-pixel:end -->/g, "");
        const marker = /<!-- page-metadata:start -->[\s\S]*?<!-- page-metadata:end -->/;

        const pages = [
          ...[fleetLanding, fleetTerms].map((page) => [page.path, publicMetadata(page)] as const),
          ["/fleet/terms", publicMetadata(fleetTerms)] as const,
          ...Object.entries(fleetPrivateTitles).map(([path, title]) => [
            path, [`<title>${title} | FastMet Fleet</title>`, meta("robots", fleetNoindex), meta("referrer", "no-referrer")],
          ] as const),
        ];
        for (const [path, tags] of pages) {
          const staticTags = tags.map((tag) => tag.replace(/^<\w+/, "$& data-fleet-static"));
          this.emitFile({
            type: "asset",
            fileName: `${path.slice(1)}/index.html`,
            source: shell.replace(marker, staticTags.join("\n    ")),
          });
        }
      },
    },
  };
}
