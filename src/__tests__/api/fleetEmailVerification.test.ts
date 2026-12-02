import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkVerificationLink,
  confirmVerificationLink,
  loadVerificationSession,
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
});
