import { describe, expect, it, vi } from "vitest";
import { fleetApplicationFormSchema } from "@/schemas/fleetRegistration";
import { validFleetApplication } from "@/__tests__/fixtures/fleetFixtures";
import { fleetApplicationsUrl, submitFleetApplication } from "@/api/fleetApplications";
import { normalizeFleetMobileEdit } from "@/lib/fleetMobile";

vi.mock("@/helper/constant", () => ({ API_URL: "https://api.example.test" }));
const values = () => fleetApplicationFormSchema.parse(validFleetApplication());
const enterMobile = (value: string) => normalizeFleetMobileEdit(value, value.length, value.length)?.value;

describe("Fleet submissions", () => {
  it("posts a CAPTCHA header and normalized application values in the multipart body", async () => {
    const receipt = { registrationSession: "a".repeat(43), delivery: "sent" };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(receipt, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const normalized = fleetApplicationFormSchema.parse({
      ...validFleetApplication(),
      dispatchPhone: enterMobile("123456789"),
      ownerMobile: enterMobile("9175550141"),
      repMobile: enterMobile("+63 (912) 345-6789"),
    });
    expect(await submitFleetApplication(normalized, "test-captcha")).toEqual({ ok: true, receipt });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(fleetApplicationsUrl);
    const request = new Request(url, options);
    expect(request.method).toBe("POST");
    expect(request.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    const body = await request.formData();
    expect(request.headers.get("X-Captcha-Token")).toBe("test-captcha");
    expect(body.has("captcha")).toBe(false);
    expect(body.get("companyEmail")).toBe("test@example.com");
    expect(body.get("tin")).toBe("001002003");
    expect(body.get("ownerMobile")).toBe("09175550141");
    expect(body.get("repMobile")).toBe("09123456789");
    expect(body.get("dispatchPhone")).toBe("09123456789");
    expect(body.get("acceptTerms")).toBe("true");
    expect(body.get("logo")).toBeInstanceOf(File);
    expect(body.get("repGovernmentId")).toBeInstanceOf(File);
    expect(body.has("password")).toBe(false);
  });
  it("sends one owner ID and omits manual representative details while using the owner", async () => {
    const input = validFleetApplication();
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ registrationSession: "a".repeat(43), delivery: "sent" }, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await submitFleetApplication(fleetApplicationFormSchema.parse({
      ...input, ownerMobile: enterMobile("639175550141"), sameAsOwner: true,
    }), "test-captcha");
    const form = fetchMock.mock.calls[0][1].body as FormData;
    expect(form.get("sameAsOwner")).toBe("true");
    expect(form.get("ownerGovernmentId")).toBeInstanceOf(File);
    expect(form.get("ownerMobile")).toBe("09175550141");
    expect(form.get("repPosition")).toBe("Manager");
    for (const field of ["repFirstName", "repLastName", "repMobile", "repAddress", "repGovernmentId", "authorizationLetter"]) {
      expect(form.has(field)).toBe(false);
    }
    expect(input.repGovernmentId).toBeInstanceOf(File);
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
  it("maps a duplicate Business TIN at submission to its field", async () => {
    const message = "This Business TIN is already used by an active Fleet application.";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      success: false, message, errors: [{ field: "tin", message }],
    }, { status: 409 })));
    expect(await submitFleetApplication(values(), "test-captcha")).toEqual({
      ok: false, message, fieldErrors: [{ name: "tin", message }],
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
