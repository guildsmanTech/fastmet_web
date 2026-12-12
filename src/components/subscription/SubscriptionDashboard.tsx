import { useEffect, useState } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CircleAlert, CircleCheck, Clock, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  cancelCheckout,
  fetchHistory,
  fetchPlans,
  startCheckout,
  SubscriptionApiError,
} from "@/api/subscription";
import { isSafeCheckoutUrl } from "@/helper/subscription";
import type { SubscriptionPlanId } from "@/types/subscription";
import ActivePlanCard from "./ActivePlanCard";
import PlanCards from "./PlanCards";
import SubscriptionHistory from "./SubscriptionHistory";

type Props = {
  readonly token: string;
  readonly firstName: string;
  readonly onLogout: () => void;
  readonly onSessionExpired: () => void;
};

const errorMessage = (err: unknown) =>
  err instanceof Error
    ? err.message
    : "Something went wrong. Please try again.";

export default function SubscriptionDashboard({
  token,
  firstName,
  onLogout,
  onSessionExpired,
}: Props) {
  const queryClient = useQueryClient();
  const [busyPlan, setBusyPlan] = useState<SubscriptionPlanId | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  // The shared client defaults to staleTime: Infinity; money-related data must
  // always be re-read from the server.
  const plansQuery = useQuery({
    queryKey: ["subscription", "plans", token],
    queryFn: () => fetchPlans(token),
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
  });

  const historyQuery = useInfiniteQuery({
    queryKey: ["subscription", "history", token],
    queryFn: ({ pageParam }) => fetchHistory(token, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
  });

  const sessionExpired = [plansQuery.error, historyQuery.error].some(
    (err) => err instanceof SubscriptionApiError && err.sessionExpired,
  );
  useEffect(() => {
    if (sessionExpired) onSessionExpired();
  }, [sessionExpired, onSessionExpired]);

  const refreshAll = () =>
    queryClient.invalidateQueries({ queryKey: ["subscription"] });

  const handleSubscribe = async (plan: SubscriptionPlanId) => {
    if (busyPlan) return;
    setActionError("");
    setActionNotice("");
    setBusyPlan(plan);
    try {
      const result = await startCheckout(token, plan);
      if (!isSafeCheckoutUrl(result.checkoutUrl)) {
        throw new Error("We couldn't open the payment page. Please try again.");
      }
      // Leave the button disabled: the browser is navigating away.
      window.location.assign(result.checkoutUrl);
    } catch (err) {
      if (err instanceof SubscriptionApiError && err.sessionExpired) {
        onSessionExpired();
        return;
      }
      // An earlier checkout turned out to be paid: the server applied it and
      // opened no new invoice. Good news, not an error.
      if (
        err instanceof SubscriptionApiError &&
        err.code === "PREVIOUS_PAYMENT_FOUND"
      ) {
        setActionNotice(err.message);
      } else {
        setActionError(errorMessage(err));
      }
      setBusyPlan(null);
      void refreshAll();
    }
  };

  const handleCancelPending = async (id: string) => {
    setActionError("");
    setActionNotice("");
    setCancelling(true);
    try {
      const state = await cancelCheckout(token, id);
      if (state.status === "completed") {
        setActionNotice(
          "That payment was already completed, so your plan is now active.",
        );
      }
    } catch (err) {
      if (err instanceof SubscriptionApiError && err.sessionExpired) {
        onSessionExpired();
        return;
      }
      setActionError(errorMessage(err));
    } finally {
      setCancelling(false);
      void refreshAll();
    }
  };

  const plans = plansQuery.data;
  const historyItems = historyQuery.data?.pages.flatMap((p) => p.items) ?? [];

  if (plansQuery.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (plansQuery.isError || !plans) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 mx-auto text-center bg-white border border-gray-200 max-w-md rounded-2xl">
        <p className="text-sm text-red-700">{errorMessage(plansQuery.error)}</p>
        <div className="flex gap-3">
          <Button
            type="button"
            className="text-white cursor-pointer"
            onClick={() => void plansQuery.refetch()}
          >
            Try again
          </Button>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={onLogout}
          >
            Log out
          </Button>
        </div>
      </div>
    );
  }

  const displayName = firstName || plans.driver.firstName || "Driver";

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center min-w-0 gap-3 md:gap-4">
          <div
            aria-hidden="true"
            className="flex items-center justify-center text-lg font-bold text-white rounded-full size-11 shrink-0 bg-primary md:size-14 md:text-xl"
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs truncate text-slate-500 md:text-sm">
              Hi, <span className="font-semibold text-secondary">{displayName}</span>
            </p>
            <h1 className="text-xl font-bold leading-tight text-secondary md:text-3xl">
              Driver Subscription
            </h1>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Log out"
          className="cursor-pointer shrink-0"
          onClick={onLogout}
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Log out</span>
        </Button>
      </header>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 text-xs text-red-700 border border-red-200 md:text-sm bg-red-50 rounded-xl"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p>{actionError}</p>
        </div>
      )}
      {actionNotice && (
        <div
          role="status"
          className="flex items-start gap-3 p-4 text-xs text-green-800 border border-green-200 md:text-sm bg-green-50 rounded-xl"
        >
          <CircleCheck className="mt-0.5 size-4 shrink-0" />
          <p>{actionNotice}</p>
        </div>
      )}

      <ActivePlanCard data={plans} />

      {plans.pendingCheckout && (
        <div className="flex flex-col gap-4 p-4 border md:p-5 border-amber-200 bg-amber-50 rounded-2xl lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center rounded-lg size-9 shrink-0 bg-amber-100 text-amber-700">
              <Clock className="size-4" />
            </div>
            <div>
              <p className="text-sm font-bold md:text-base text-amber-900">
                You have an unfinished payment
              </p>
              <p className="mt-1 text-xs md:text-sm text-amber-900/80">
                Continue it, or cancel it to choose a different plan. If you
                already paid, please wait a few minutes and refresh this page —
                don&apos;t pay again.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 shrink-0 sm:flex">
            <Button
              type="button"
              className="text-white cursor-pointer"
              disabled={
                cancelling ||
                busyPlan !== null ||
                !isSafeCheckoutUrl(plans.pendingCheckout.checkoutUrl)
              }
              onClick={() =>
                window.location.assign(plans.pendingCheckout!.checkoutUrl)
              }
            >
              Continue payment
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-white cursor-pointer"
              disabled={cancelling || busyPlan !== null}
              onClick={() =>
                void handleCancelPending(plans.pendingCheckout!.id)
              }
            >
              {cancelling ? "Cancelling…" : "Cancel payment"}
            </Button>
          </div>
        </div>
      )}

      <PlanCards
        data={plans}
        busyPlan={busyPlan}
        // One open checkout at a time: finish or cancel it to pick another.
        disabled={cancelling || Boolean(plans.pendingCheckout)}
        onSubscribe={(plan) => void handleSubscribe(plan)}
      />

      <SubscriptionHistory
        items={historyItems}
        loading={historyQuery.isPending}
        error={historyQuery.isError ? errorMessage(historyQuery.error) : ""}
        hasMore={Boolean(historyQuery.hasNextPage)}
        loadingMore={historyQuery.isFetchingNextPage}
        onLoadMore={() => void historyQuery.fetchNextPage()}
      />
    </div>
  );
}
