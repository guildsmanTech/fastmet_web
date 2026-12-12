import process from "node:process";
import {next} from "@vercel/functions";
import {renderBlogPostPage} from "./src/lib/blogPostPage.js";

// Vercel Routing Middleware. Blog posts live in the backend, so the build
// can't write their preview tags. This adds each post's title, excerpt and
// image to the page HTML for link previews and search engines.
export const config = {matcher: "/blog/:slug", runtime: "nodejs"};

let warnedMissingApiUrl = false;

export default async function middleware(request: Request) {
  const apiUrl = process.env.VITE_API_URL;
  if (!apiUrl) {
    if (!warnedMissingApiUrl) {
      console.error("[blog-meta] VITE_API_URL is not set; serving blog posts without preview tags");
      warnedMissingApiUrl = true;
    }
    return next();
  }
  return (await renderBlogPostPage(request, apiUrl)) ?? next();
}
