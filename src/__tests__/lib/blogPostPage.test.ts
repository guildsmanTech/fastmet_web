import {describe, expect, it, vi} from "vitest";
import {renderBlogPostPage} from "@/lib/blogPostPage";

const API = "https://api.example.test";
const SITE = "https://fastmet.com.ph";
const template = `<html><head>
    <!-- page-metadata:start -->
    <title data-page-static>Home</title>
    <!-- page-metadata:end -->
  </head><body><div id="root"></div></body></html>`;

const post = {
  _id: "p1",
  title: "How pooling works",
  slug: "how-pooling-works",
  excerpt: "Share a trip and pay less.",
  heroImage: "https://res.cloudinary.com/x/pool.jpg",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-03T00:00:00.000Z",
  content: "<p>Body</p>",
};

type Answer = Response | Error;

function stubFetch({page = new Response(template), api = Response.json({success: true, data: post})}: {page?: Answer; api?: Answer} = {}) {
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const answer = String(input).startsWith(API) ? api : page;
    if (answer instanceof Error) throw answer;
    return answer;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const request = (path: string, headers?: HeadersInit) => new Request(`${SITE}${path}`, {headers});

describe("blog post middleware page", () => {
  it("serves the post's title, canonical URL and preview tags", async () => {
    const fetchMock = stubFetch();
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await renderBlogPostPage(request("/blog/how-pooling-works", {cookie: "_vercel_jwt=abc"}), API);
    const html = await res!.text();

    expect(res!.status).toBe(200);
    expect(res!.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(html).toContain("<title data-page-static>How pooling works | FastMet Blog</title>");
    expect(html).toContain(`<link data-page-static rel="canonical" href="${SITE}/blog/how-pooling-works" />`);
    expect(html).toContain('property="og:image" content="https://res.cloudinary.com/x/pool.jpg"');
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).not.toContain(">Home<");
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/blogs/how-pooling-works`, expect.anything());
    const [, pageInit] = fetchMock.mock.calls.find(([input]) => String(input) === `${SITE}/`)!;
    expect(pageInit?.headers).toEqual({cookie: "_vercel_jwt=abc"});
  });

  it("answers 404 with noindex for a missing post", async () => {
    stubFetch({api: Response.json({success: false, error: "Post not found."}, {status: 404})});

    const res = await renderBlogPostPage(request("/blog/nope"), API);
    const html = await res!.text();

    expect(res!.status).toBe(404);
    expect(html).toContain('name="robots" content="noindex, nofollow, noarchive"');
    expect(html).not.toContain('rel="canonical"');
  });

  it("treats an undecodable slug as missing without calling the API", async () => {
    const fetchMock = stubFetch();

    const res = await renderBlogPostPage(request("/blog/%E0%A4%A"), API);

    expect(res!.status).toBe(404);
    expect(fetchMock.mock.calls.some(([input]) => String(input).startsWith(API))).toBe(false);
  });

  it("encodes the slug for the API call", async () => {
    const fetchMock = stubFetch();

    await renderBlogPostPage(request("/blog/a%3Fb%3D1"), API);

    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/blogs/a%3Fb%3D1`, expect.anything());
  });

  it.each([
    ["a server error", Response.json({success: false}, {status: 500})],
    ["a timeout", new Error("The operation was aborted due to timeout")],
    ["an unexpected body", Response.json({success: true, data: {title: 1}})],
  ])("answers 503 with the plain page after %s", async (_name, api) => {
    stubFetch({api});
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await renderBlogPostPage(request("/blog/how-pooling-works"), API);

    expect(res!.status).toBe(503);
    expect(res!.headers.get("cache-control")).toBe("no-store");
    expect(res!.headers.get("retry-after")).toBe("120");
    expect(await res!.text()).toBe(template);
    expect(errorLog).toHaveBeenCalled();
  });

  it.each([
    ["a failed page request", new Response("Unauthorized", {status: 401})],
    ["a network error", new Error("fetch failed")],
    ["a page without the metadata block", new Response("<html></html>")],
  ])("falls back to the normal page after %s", async (_name, page) => {
    stubFetch({page});
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await renderBlogPostPage(request("/blog/how-pooling-works"), API)).toBeNull();
  });

  it("leaves other paths to the normal page", async () => {
    const fetchMock = stubFetch();

    expect(await renderBlogPostPage(request("/blog/a/b"), API)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
