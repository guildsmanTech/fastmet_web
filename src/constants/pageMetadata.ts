import type {IBlogPostDetail} from "../types/blog.js";

// One source for each page's title, description and preview image. Pages show
// them through PageMeta. The build (vite.page-metadata.ts) and the blog post
// middleware (middleware.ts) write the same tags into the HTML, because link
// previews and some crawlers don't run JavaScript.
// Plain relative imports only: the Vite config and the middleware load this.

export const SITE_URL = "https://fastmet.com.ph";
export const SITE_NAME = "FastMet";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
export const DEFAULT_IMAGE_ALT = "FastMet logo";

export type JsonLd = Record<string, unknown>;

type BasePage = {
  // URL path. The build writes the page's HTML to `<path>/index.html`.
  path: string;
  // Also serve the HTML for every path below this one (`/track/:token`).
  subpaths?: true;
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
};

export type IndexedPage = BasePage & {
  noindex?: false;
  description: string;
  article?: {publishedTime: string; modifiedTime?: string};
  jsonLd?: JsonLd[];
};

export type HiddenPage = BasePage & {
  noindex: true;
  // Drops the Meta Pixel. These URLs carry share tokens or session ids, which
  // the pixel would send to Facebook.
  noTracking?: true;
};

export type PageMetadata = IndexedPage | HiddenPage;

const organization: JsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/fastmet_icon.png`,
  description: "On-demand delivery platform in Greater Manila",
  areaServed: "Greater Manila",
  sameAs: [],
};

export const pages = {
  home: {
    path: "/",
    title: "FastMet – Fast & Reliable On-Demand Delivery in Greater Manila",
    description:
      "Book a courier in seconds. FastMet connects users and businesses with the right partner-driver and vehicle — from motorcycle to wing van — across Greater Manila and nationwide land routes. Pre-register now.",
    jsonLd: [
      {"@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL},
      organization,
    ],
  },
  about: {
    path: "/about",
    title: "About FastMet | On-Demand Delivery in Greater Manila",
    description:
      "FastMet is an on-demand delivery platform for individuals, online sellers, businesses, and partner-drivers. Learn our mission, values, and how we connect Greater Manila to nationwide deliveries.",
  },
  partnerDriver: {
    path: "/partner-driver",
    title: "Become a FastMet Partner-Driver | Greater Manila",
    description:
      "Download the FastMet Driver app. Own a motorcycle, sedan, van, or truck? Manage deliveries and grow as a partner-driver across Greater Manila.",
  },
  deliveryServices: {
    path: "/delivery-services",
    title: "FastMet Delivery Services | On-Demand Delivery in Greater Manila",
    description:
      "Pre-register as a FastMet user for fast, reliable delivery across Greater Manila. Get updates on launch, coverage, promos, and platform access.",
  },
  userRegister: {
    path: "/user-register",
    title: "User Pre-Registration | FastMet",
    description:
      "Pre-register as a FastMet user in Greater Manila. Be among the first to book fast, reliable deliveries and unlock exclusive early rewards.",
  },
  getQuote: {
    path: "/get-a-quote",
    title: "Get a Quote | FastMet",
    description:
      "Enter your pickup and drop-off to see FastMet delivery prices for every vehicle and load size.",
  },
  deleteAccount: {
    path: "/delete-account",
    title: "Delete Account | FastMet",
    description:
      "Request deletion of your FastMet account. See what personal data is deleted, what is retained for legal and accounting reasons, and how to cancel during the 30-day grace period.",
  },
  blog: {
    path: "/blog",
    title: "Blog – News, Guides & Updates | FastMet",
    description:
      "Stay up to date with FastMet news, driver guides, user tips, and company announcements. Everything happening at FastMet — straight from the team.",
  },
  privacyUser: {
    path: "/legal/privacy-policy/user",
    title: "User App Privacy Policy | FastMet",
    description:
      "How FastMet collects, uses, and protects the personal data of customers who book deliveries in the FastMet app.",
  },
  privacyDriver: {
    path: "/legal/privacy-policy/driver",
    title: "Driver App Privacy Policy | FastMet",
    description:
      "How FastMet collects, uses, and protects the personal data of partner-drivers who use the FastMet Driver app.",
  },
  termsUser: {
    path: "/legal/terms/user",
    title: "User App Terms & Conditions | FastMet",
    description: "The terms that apply when you book deliveries with the FastMet app.",
  },
  termsDriver: {
    path: "/legal/terms/driver",
    title: "Driver App Terms & Conditions | FastMet",
    description: "The terms that apply to partner-drivers who deliver with the FastMet Driver app.",
  },
  subscription: {
    path: "/subscription",
    title: "Driver Subscription | FastMet",
    description:
      "Log in with your mobile number or email to view your FastMet driver subscription and choose a plan.",
    noindex: true,
  },
  subscriptionResult: {
    path: "/subscription/result",
    title: "Payment status | FastMet",
    noindex: true,
  },
  track: {
    path: "/track",
    subpaths: true,
    title: "Live tracking | FastMet",
    noindex: true,
    noTracking: true,
  },
  // Webview pages inside the FastMet apps.
  appView: {
    path: "/app-view",
    subpaths: true,
    title: SITE_NAME,
    noindex: true,
    noTracking: true,
  },
} satisfies Record<string, PageMetadata>;

// Every page except home gets its own HTML file. Home is index.html itself.
export const generatedPages: PageMetadata[] = Object.values(pages).filter(
  (page) => page.path !== pages.home.path,
);

export type BlogPostMeta = Pick<IBlogPostDetail, "title" | "slug" | "excerpt" | "heroImage" | "createdAt"> & {
  updatedAt?: string;
};

export function blogPostPage(post: BlogPostMeta): IndexedPage {
  const path = `/blog/${encodeURIComponent(post.slug)}`;
  return {
    path,
    title: `${post.title} | FastMet Blog`,
    description: post.excerpt,
    image: post.heroImage,
    imageAlt: post.title,
    article: {publishedTime: post.createdAt, modifiedTime: post.updatedAt},
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        image: [post.heroImage],
        datePublished: post.createdAt,
        dateModified: post.updatedAt ?? post.createdAt,
        mainEntityOfPage: `${SITE_URL}${path}`,
        author: {"@type": "Organization", name: SITE_NAME, url: SITE_URL},
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          logo: {"@type": "ImageObject", url: `${SITE_URL}/fastmet_icon.png`},
        },
      },
    ],
  };
}

export const blogPostNotFound: HiddenPage = {
  path: "/blog",
  title: "Post not found | FastMet Blog",
  noindex: true,
};
