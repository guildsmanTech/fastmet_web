import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SubscriptionHistory from "@/components/subscription/SubscriptionHistory";
import type { HistoryItem } from "@/types/subscription";

const row = (overrides: Partial<HistoryItem>): HistoryItem => ({
  id: "row",
  plan: "month_1",
  label: "1 month",
  status: "completed",
  source: "checkout",
  amount: 450,
  originalAmount: 450,
  discountPercent: 0,
  startsOn: "2026-12-01",
  endsOn: "2026-12-30",
  paidAt: "2026-12-01T02:00:00.000Z",
  createdAt: "2026-12-01T02:00:00.000Z",
  ...overrides,
});

const render = (items: HistoryItem[]) =>
  renderToStaticMarkup(
    <SubscriptionHistory
      items={items}
      loading={false}
      error=""
      hasMore={false}
      loadingMore={false}
      onLoadMore={() => {}}
    />,
  );

// The table (tablet and up) and the cards (mobile) both render each row.
const count = (html: string, text: string) => html.split(text).length - 1;

describe("SubscriptionHistory", () => {
  it("shows a free trial as claimed and free, never paid", () => {
    const html = render([
      row({
        id: "t",
        plan: "trial",
        label: "Free trial",
        source: "trial",
        amount: 0,
        originalAmount: 0,
        paidAt: null,
      }),
    ]);
    expect(count(html, ">Claimed<")).toBe(2);
    expect(count(html, ">Free<")).toBe(2);
    expect(html).not.toContain(">Paid<");
    expect(html).not.toContain("₱0");
  });

  it("keeps paid and complimentary rows as before", () => {
    const html = render([
      row({ id: "p" }),
      row({ id: "g", source: "admin_grant", amount: 0, originalAmount: 0 }),
    ]);
    expect(count(html, ">Paid<")).toBe(2);
    expect(count(html, ">Complimentary<")).toBe(2);
    expect(count(html, ">Free<")).toBe(2);
    expect(count(html, ">₱450<")).toBe(2);
  });
});
