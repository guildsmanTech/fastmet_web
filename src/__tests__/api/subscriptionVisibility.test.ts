import {afterEach, describe, expect, it, vi} from "vitest";
import {fetchSubscriptionVisibility} from "@/api/subscription";

vi.mock("@/helper/constant", () => ({API_URL: "https://api.example.test"}));

afterEach(() => vi.unstubAllGlobals());

describe("fetchSubscriptionVisibility", () => {
  it.each([true, false])("returns the public visibility flag (%s)", async (visible) => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({success: true, visible}));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSubscriptionVisibility()).resolves.toBe(visible);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.test/api/web/driver/subscription/visibility",
      {signal: expect.any(AbortSignal)},
    );
  });

  it.each([
    () => Response.json({success: true, visible: true}, {status: 503}),
    () => Response.json({success: false, visible: true}),
    () => Response.json({success: true, visible: "true"}),
    () => new Response("<html>Not available</html>"),
  ])("rejects an unavailable or invalid visibility response", async (response) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response()));

    await expect(fetchSubscriptionVisibility()).rejects.toThrow("Could not load subscription visibility.");
  });
});
