import { useLayoutEffect } from "react";
import { Helmet } from "react-helmet-async";
import { fleetBreadcrumb, fleetLanding, fleetNoindex, fleetSite } from "./fleetMetadata";

type FleetMetaProps =
  | { title: string; noindex: true }
  | { title: string; description: string; path: string; image: string; imageAlt: string; noindex?: false };

export default function FleetMeta(props: Readonly<FleetMetaProps>) {
  useLayoutEffect(() => {
    // React 19 inserts the Helmet tags without adopting tags in Vite's static shell.
    document.querySelectorAll("[data-fleet-static], [data-page-static]").forEach((tag) => tag.remove());
  }, []);

  if (props.noindex) {
    return (
      <Helmet>
        <title>{props.title} | FastMet Fleet</title>
        <meta name="robots" content={fleetNoindex} />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
    );
  }
  const { title, description, path, image, imageAlt } = props;
  const url = `${fleetSite}${path}`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:site_name" content="FastMet" />
      <meta property="og:locale" content="en_PH" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />
      {path === fleetLanding.path && (
        <script type="application/ld+json">{JSON.stringify(fleetBreadcrumb)}</script>
      )}
    </Helmet>
  );
}
