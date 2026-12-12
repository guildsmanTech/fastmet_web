export const fleetSite = "https://fastmet.com.ph";

export const fleetLanding = {
  title: "FastMet Fleet | Fleet Management for Philippine Logistics",
  description: "Manage vehicles, drivers, bookings and dispatch in one company account. FastMet Fleet is built for trucking and logistics companies in the Philippines.",
  path: "/fleet",
  image: `${fleetSite}/fleet-social.jpg`,
  imageAlt: "Laptop displaying the FastMet Fleet dashboard",
};

export const fleetTerms = {
  title: "Fleet Terms and Conditions | FastMet",
  description: "Draft terms for FastMet Fleet company applications, verification and account responsibility.",
  path: "/legal/privacy-policy/fleet",
  image: `${fleetSite}/og-image.png`,
  imageAlt: "FastMet logo",
};

export const fleetBreadcrumb = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FastMet", item: fleetSite },
    { "@type": "ListItem", position: 2, name: "FastMet Fleet", item: fleetSite + fleetLanding.path },
  ],
};

export const fleetPrivateTitles = {
  "/fleet/register": "Register your company",
  "/fleet/verify-email": "Verify your email address",
  "/fleet/confirm-email": "Confirm your email address",
  "/fleet/awaiting-approval": "Awaiting application review",
};

export const fleetNoindex = "noindex, nofollow, noarchive";
