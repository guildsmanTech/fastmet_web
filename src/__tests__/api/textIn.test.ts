import {afterEach, describe, expect, it, vi} from "vitest";
import {
  buildSmsUrl,
  getWebTextInStatus,
  newTextInSession,
  startWebTextIn,
} from "@/api/textIn";

vi.mock("@/helper/constant", () => ({API_URL: "https://api.example.test"}));

afterEach(() => vi.unstubAllGlobals());

describe("newTextInSession", () => {
  it("makes a session id the server accepts, new each time", () => {
    const a = newTextInSession();
    const b = newTextInSession();
    expect(a).toMatch(/^[A-Za-z0-9-]{16,64}$/);
    expect(a).not.toBe(b);
  });
});

describe("buildSmsUrl", () => {
  it("uses the body separator each platform reads", () => {
    expect(buildSmsUrl(true, "+639170000001", "FASTMET VERIFY 482913")).toBe(
      "sms:+639170000001&body=FASTMET%20VERIFY%20482913",
    );
    expect(buildSmsUrl(false, "+639170000001", "FASTMET VERIFY 482913")).toBe(
      "sms:+639170000001?body=FASTMET%20VERIFY%20482913",
    );
  });
});

describe("startWebTextIn", () => {
  it("posts the number, captcha, session and purpose", async () => {
    const attempt = {attemptId: "a1", message: "FASTMET VERIFY 123456"};
    const fetchMock = vi.fn().mockResolvedValue(Response.json({success: true, ...attempt}));
    vi.stubGlobal("fetch", fetchMock);

    const input = {
      phoneNumber: "639171234567",
      captcha: "token",
      session: "0123456789abcdef",
      purpose: "deletion" as const,
    };
    const result = await startWebTextIn(input);

    expect(result.ok).toBe(true);
    expect(result.data.attemptId).toBe("a1");
    expect(fetchMock).toHaveBeenCalledWith("https://api.example.test/api/auth/text-in-web", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(input),
    });
  });

  it("returns the refusal and the wait from Retry-After", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {success: false, error: "Too many codes."},
          {status: 429, headers: {"Retry-After": "120"}},
        ),
      ),
    );

    const result = await startWebTextIn({
      phoneNumber: "639171234567",
      captcha: "token",
      session: "0123456789abcdef",
      purpose: "subscription",
    });

    expect(result).toMatchObject({ok: false, status: 429, retryAfter: 120});
    expect(result.data.error).toBe("Too many codes.");
  });

  it("survives a body that isn't JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", {status: 502})));

    const result = await startWebTextIn({
      phoneNumber: "639171234567",
      captcha: "token",
      session: "0123456789abcdef",
      purpose: "pre-register",
      email: "a@gmail.com",
    });

    expect(result).toMatchObject({ok: false, status: 502, data: {}});
  });
});

describe("getWebTextInStatus", () => {
  it("reads the attempt with this browser's session", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(Response.json({success: true, status: "verified", verifyToken: "jwt"}));
    vi.stubGlobal("fetch", fetchMock);

    const result = await getWebTextInStatus("a1", "0123456789abcdef");

    expect(result.data).toMatchObject({status: "verified", verifyToken: "jwt"});
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.test/api/auth/text-in-web/a1?session=0123456789abcdef",
    );
  });
});
