import {z} from "zod";
import {blogPostNotFound, blogPostPage} from "../constants/pageMetadata.js";
import {hasMetadataBlock, withPageHead} from "./pageHead.js";

// Builds a blog post's HTML with its preview tags, for middleware.ts.
// Plain relative imports only: Vercel bundles the middleware on its own.

const TIMEOUT_MS = 3000;

const postResponseSchema = z.object({
  data: z.object({
    title: z.string().min(1),
    slug: z.string().min(1),
    excerpt: z.string(),
    heroImage: z.string().min(1),
    createdAt: z.string(),
    updatedAt: z.string().optional(),
  }),
});

type PostResult =
  | {kind: "found"; post: z.infer<typeof postResponseSchema>["data"]}
  | {kind: "missing"}
  | {kind: "failed"};

function htmlResponse(html: string, status: number, headers: Record<string, string> = {}) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      ...headers,
    },
  });
}

function reason(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

// The built index.html of this deployment. The cookie is passed on so a
// protected preview deployment also answers.
async function loadTemplate(request: Request) {
  const cookie = request.headers.get("cookie");
  try {
    const res = await fetch(new URL("/", request.url), {
      headers: cookie ? {cookie} : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error("[blog-meta] page template request failed", {status: res.status});
      return null;
    }
    const html = await res.text();
    if (!hasMetadataBlock(html)) {
      console.error("[blog-meta] page template has no page-metadata block");
      return null;
    }
    return html;
  } catch (error) {
    console.error("[blog-meta] page template request failed", {reason: reason(error)});
    return null;
  }
}

async function loadPost(apiUrl: string, slug: string): Promise<PostResult> {
  try {
    const res = await fetch(`${apiUrl}/api/blogs/${encodeURIComponent(slug)}`, {
      headers: {accept: "application/json"},
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) return {kind: "missing"};
    if (!res.ok) {
      console.error("[blog-meta] blog post request failed", {slug, status: res.status});
      return {kind: "failed"};
    }
    const parsed = postResponseSchema.safeParse(await res.json());
    if (!parsed.success) {
      console.error("[blog-meta] blog post response has an unexpected shape", {slug});
      return {kind: "failed"};
    }
    return {kind: "found", post: parsed.data.data};
  } catch (error) {
    console.error("[blog-meta] blog post request failed", {slug, reason: reason(error)});
    return {kind: "failed"};
  }
}

// The slug from `/blog/:slug`, `null` for other paths, `undefined` when the
// path can't be decoded (treated as a missing post).
function slugFrom(request: Request): string | null | undefined {
  const match = /^\/blog\/([^/]+)$/.exec(new URL(request.url).pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return undefined;
  }
}

// Returns `null` when the normal page should be served instead.
export async function renderBlogPostPage(request: Request, apiUrl: string): Promise<Response | null> {
  const slug = slugFrom(request);
  if (slug === null) return null;

  const [template, result] = await Promise.all([
    loadTemplate(request),
    slug === undefined ? Promise.resolve<PostResult>({kind: "missing"}) : loadPost(apiUrl, slug),
  ]);
  if (!template) return null;

  switch (result.kind) {
    case "found":
      return htmlResponse(withPageHead(template, blogPostPage(result.post)), 200);
    case "missing":
      return htmlResponse(withPageHead(template, blogPostNotFound), 404);
    case "failed":
      // Temporary: crawlers retry later instead of indexing a page without
      // the post's tags. Visitors still get the page, which loads the post.
      return htmlResponse(template, 503, {"cache-control": "no-store", "retry-after": "120"});
  }
}
