import type { QuoteTab, QuoteVariant } from "@/types/quote";

export const priceForTab = (v: QuoteVariant, tab: QuoteTab): number | null => {
  const prices: Record<QuoteTab, number | null> = {
    regular: v.regularPrice,
    priority: v.priorityPrice,
    pooling: v.poolingPrice,
  };

  return prices[tab];
};
