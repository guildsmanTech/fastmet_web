import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPublicQuote, QuoteApiError } from "@/api/quote";

vi.mock("@/helper/constant", () => ({ API_URL: "https://api.example.test" }));

const body = {
  pickUp: { coords: { lat: 14.8433, lng: 120.8114 } },
  dropOff: { coords: { lat: 14.6566, lng: 121.0296 } },
  recaptchaToken: "token",
};

afterEach(() => vi.unstubAllGlobals());

describe("fetchPublicQuote", () => {
  it("posts the trip with a time limit and returns the quote", async () => {
    const quote = { distanceKm: 40, bookingTypes: { regular: true, priority: true, pooling: false }, vehicles: [] };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(quote));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchPublicQuote(body)).resolves.toEqual(quote);
    const [url, options] = fetchMock.mock.lastCall!;
    expect(url).toBe("https://api.example.test/api/public/quote");
    expect(options).toMatchObject({ method: "POST", body: JSON.stringify(body) });
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("ends a request the server never answers with a retry message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")));

    const err = await fetchPublicQuote(body).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(QuoteApiError);
    expect(err).toMatchObject({
      status: 0,
      message: "Getting your price is taking too long. Please try again in a moment.",
    });
  });

  it("reports other fetch failures as a network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchPublicQuote(body)).rejects.toMatchObject({
      status: 0,
      message: "Network error. Please check your connection and try again.",
    });
  });

  it("keeps the area code from a rejected pickup", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
      { success: false, message: "Pickup is outside our service area.", code: "PICKUP_AREA" },
      { status: 422 },
    )));

    await expect(fetchPublicQuote(body)).rejects.toMatchObject({
      status: 422,
      code: "PICKUP_AREA",
      message: "Pickup is outside our service area.",
    });
  });
});
