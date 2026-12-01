import { describe, expect, it, vi } from "vitest";
import { fleetApplicationFormSchema } from "@/schemas/fleetRegistration";
import { validFleetApplication } from "@/__tests__/fixtures/fleetFixtures";
import { fleetApplicationsUrl, submitFleetApplication } from "@/api/fleetApplications";

vi.mock("@/helper/constant", () => ({ API_URL: "https://api.example.test" }));
const values = () => fleetApplicationFormSchema.parse(validFleetApplication());

describe("Fleet submissions", () => {
  it("posts normalized multipart values with the CAPTCHA in a header and no manual content-type", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await submitFleetApplication(values(), "test-captcha")).toEqual({ ok: true });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(fleetApplicationsUrl);
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "X-Captcha-Token": "test-captcha" });
    const body = options.body as FormData;
    expect(body.has("captcha")).toBe(false);
    expect(body.get("companyEmail")).toBe("test@example.com");
    expect(body.get("tin")).toBe("001002003");
    expect(body.get("acceptTerms")).toBe("true");
    expect(body.get("logo")).toBeInstanceOf(File);
    expect(body.get("repGovernmentId")).toBeInstanceOf(File);
    expect(body.has("password")).toBe(false);
  });
  it("maps known server errors while ignoring unknown fields and non-text errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      success: false,
      message: "Duplicate email",
      errors: [
        { field: "companyEmail", message: "Already used" },
        { field: "logo", message: "Required" },
        { field: "password", message: "Unexpected" },
        { field: "tin", message: 123 },
      ],
    }, { status: 409 })));
    expect(await submitFleetApplication(values(), "test-captcha")).toEqual({ ok: false, message: "Duplicate email", fieldErrors: [{ name: "companyEmail", message: "Already used" }, { name: "logo", message: "Required" }] });
  });
  it("replaces the generic validation message when fields are highlighted", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      success: false, message: "Validation failed", errors: [{ field: "tin", message: "Enter 9 or 12 digits." }],
    }, { status: 400 })));
    expect(await submitFleetApplication(values(), "test-captcha")).toEqual({
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: [{ name: "tin", message: "Enter 9 or 12 digits." }],
    });
  });
  it.each(["not JSON", JSON.stringify({ message: 123 }), JSON.stringify({})])("handles malformed server responses", async (body) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status: 503 })));
    expect(await submitFleetApplication(values(), "test-captcha")).toEqual({ ok: false, message: "Unable to submit your application. Please try again.", fieldErrors: [] });
  });
  it("exposes the retry interval for an HTTP 429 response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "Please wait", retryAfterSeconds: 240 }, { status: 429 })));
    expect(await submitFleetApplication(values(), "test-captcha")).toMatchObject({
      ok: false, rateLimited: true, message: "Please wait", retryAfterSeconds: 240,
    });
  });
  it("returns a recoverable error after a network failure without changing the selected files", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network error")));
    const input = values(); const logo = input.logo;
    expect(await submitFleetApplication(input, "test-captcha")).toMatchObject({ ok: false, message: expect.stringContaining("Your entries and files are still here") });
    expect(input.logo).toBe(logo);
  });
});
