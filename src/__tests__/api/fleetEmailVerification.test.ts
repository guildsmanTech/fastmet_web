import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkVerificationLink,
  confirmVerificationLink,
  loadVerificationSession,
  requestEmailChange,
  requestVerificationEmail,
} from "@/api/fleetEmailVerification";

vi.mock("@/helper/constant", () => ({ API_URL: "https://api.example.test" }));

const session = "a".repeat(43);
const token = "b".repeat(43);

afterEach(() => vi.unstubAllGlobals());

describe("Fleet verification requests", () => {
  it("reads a status and submits confirmation as separate, private requests", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ success: true, state: "valid" }))
      .mockResolvedValueOnce(Response.json({ success: true, state: "verified" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(checkVerificationLink(token)).resolves.toEqual({ ok: true, data: { state: "valid" } });
    await expect(confirmVerificationLink(token)).resolves.toEqual({ ok: true, data: { state: "verified" } });
    for (const [index, endpoint] of ["status", "confirm"].entries()) {
      const [url, options] = fetchMock.mock.calls[index];
      expect(url).toBe(`https://api.example.test/api/fleet/applications/email-verification/${endpoint}`);
      expect(options).toMatchObject({
        method: "POST", referrerPolicy: "no-referrer", cache: "no-store", body: JSON.stringify({ token }),
      });
    }
  });

  it("keeps correction proof in the authorization header and surfaces the cooldown", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ state: "pending", email: "fleet@example.test", delivery: "failed", retryAfterSeconds: 4 }))
      .mockResolvedValueOnce(Response.json({ success: false, message: "Please wait.", retryAfterSeconds: 3 }, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(loadVerificationSession(session)).resolves.toMatchObject({ ok: true, data: { delivery: "failed" } });
    await expect(requestVerificationEmail({ session, email: "new@example.test" }))
      .resolves.toMatchObject({ ok: false, retryAfterSeconds: 3 });
    const [url, options] = fetchMock.mock.lastCall!;
    expect(url).toMatch(/email-verification\/resend$/);
    expect(options.headers.get("Authorization")).toBe(`Bearer ${session}`);
    expect(JSON.parse(options.body)).toEqual({ email: "new@example.test" });
  });

  it("requests an email change with registration proof and handles a rate-limit warning", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ retryAfterSeconds: 30 }, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(requestEmailChange(session)).resolves.toMatchObject({ ok: false, rateLimited: true, retryAfterSeconds: 30 });
    const [url, options] = fetchMock.mock.lastCall!;
    expect(url).toMatch(/email-verification\/change$/);
    expect(options.headers.get("Authorization")).toBe(`Bearer ${session}`);
    expect(options.body).toBe("{}");
  });

  it("preserves the company email conflict", async () => {
    const state = "unavailable_address";
    const message = "This value is already used by an active Fleet application.";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
      { success: false, state, message }, { status: 409 },
    )));
    await expect(confirmVerificationLink(token)).resolves.toEqual({ ok: false, state, message });
  });

  it("distinguishes an expired registration from an expired link", async () => {
    const state = "registration_expired";
    const message = "This registration has expired. Submit a new Fleet application to continue.";
    const fetchMock = vi.fn(() => Promise.resolve(Response.json(
      { success: false, state, message }, { status: 410 },
    ))).mockResolvedValueOnce(Response.json({ success: true, state }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(checkVerificationLink(token)).resolves.toEqual({ ok: true, data: { state } });
    for (const result of await Promise.all([
      confirmVerificationLink(token),
      loadVerificationSession(session),
      requestVerificationEmail({ token }),
      requestVerificationEmail({ session }),
    ])) {
      expect(result).toEqual({ ok: false, state, message });
    }
  });
});
