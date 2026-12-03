export type SubscriptionPlanId = "days_15" | "month_1" | "year_1";

/** Plan stored on a subscription row: a paid plan or the free trial. */
export type SubscriptionRowPlan = SubscriptionPlanId | "trial";

export type SubscriptionStatus = {
  enforced: boolean;
  launched: boolean;
  launchAt: string | null;
  today: string;
  active: boolean;
  endsOn: string | null;
};

export type PlanCard = {
  plan: SubscriptionPlanId;
  label: string;
  durationDays: number;
  originalPrice: number;
  finalPrice: number;
  discountPercent: number;
  perDayPrice: number;
  bestValue: boolean;
  available: boolean;
};

export type CurrentPlan = {
  plan: SubscriptionRowPlan;
  label: string;
  startsOn: string;
  endsOn: string;
  notStarted: boolean;
  daysRemaining: number;
};

export type PendingCheckout = {
  id: string;
  plan: SubscriptionPlanId;
  checkoutUrl: string;
  createdAt: string;
};

export type PlansResponse = {
  status: SubscriptionStatus;
  driver: {firstName: string};
  currentPlan: CurrentPlan | null;
  minStartDate: string | null;
  discount: {percent: number; expiresAt: string} | null;
  plans: PlanCard[];
  pendingCheckout: PendingCheckout | null;
};

export type HistoryItem = {
  id: string;
  plan: SubscriptionRowPlan;
  label: string;
  /** "dismissed" = paid, but reviewed by the team and not applied. */
  status: "completed" | "pending" | "under_review" | "revoked" | "dismissed";
  /**
   * "admin_grant" = complimentary plan, "trial" = the one-time free trial the
   * driver started in the app. Nothing was paid for either.
   */
  source: "checkout" | "admin_grant" | "trial";
  amount: number;
  originalAmount: number;
  discountPercent: number;
  startsOn: string | null;
  endsOn: string | null;
  paidAt: string | null;
  createdAt: string;
};

export type HistoryResponse = {
  items: HistoryItem[];
  nextCursor: string | null;
};

export type CheckoutResult = {
  id: string;
  plan: SubscriptionPlanId;
  checkoutUrl: string;
  reused: boolean;
};

export type CheckoutState = {
  id: string;
  plan: SubscriptionPlanId;
  label: string;
  /** "closed" = never charged; "under_review" / "dismissed" = charged but not applied. */
  status: "completed" | "pending" | "closed" | "under_review" | "dismissed";
  startsOn: string | null;
  endsOn: string | null;
};
