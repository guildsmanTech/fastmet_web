import {CalendarCheck, CircleAlert} from "lucide-react";
import {formatDay} from "@/helper/subscription";
import {cn} from "@/lib/utils";
import type {PlansResponse} from "@/types/subscription";

type Props = {
  data: PlansResponse;
};

// Days are "YYYY-MM-DD" in Manila time; count them in UTC so nothing shifts.
function dayNumber(day: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86_400_000;
}

/** Share of the current plan still left, from 0 to 100. */
function remainingPercent(startsOn: string, endsOn: string, daysRemaining: number): number {
  const start = dayNumber(startsOn);
  const end = dayNumber(endsOn);
  if (start === null || end === null) return 0;
  const totalDays = end - start + 1;
  if (totalDays <= 0) return 0;
  return Math.min(100, Math.max(0, (daysRemaining / totalDays) * 100));
}

const ENDING_SOON_DAYS = 3;

export default function ActivePlanCard({data}: Props) {
  const {currentPlan, status, minStartDate} = data;

  if (currentPlan) {
    const coveredUntil = status.endsOn ?? currentPlan.endsOn;
    // A renewal already paid for extends coverage past this plan's end.
    const hasNextPlan = coveredUntil !== currentPlan.endsOn;
    const endingSoon =
      !currentPlan.notStarted && !hasNextPlan && currentPlan.daysRemaining <= ENDING_SOON_DAYS;
    const percent = currentPlan.notStarted
      ? 100
      : remainingPercent(currentPlan.startsOn, currentPlan.endsOn, currentPlan.daysRemaining);

    return (
      <section
        aria-label="Your current plan"
        className="grid grid-cols-1 bg-white border border-gray-200 divide-y divide-gray-100 shadow-sm rounded-2xl lg:grid-cols-3 lg:divide-y-0 lg:divide-x"
      >
        <div className="flex items-start gap-4 p-5 md:p-6">
          <div
            className={cn(
              "flex items-center justify-center size-11 shrink-0 rounded-xl",
              endingSoon ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700",
            )}
          >
            <CalendarCheck className="size-5" />
          </div>
          <div className="min-w-0">
            <span
              className={cn(
                "inline-block px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase rounded-full",
                endingSoon ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-700",
              )}
            >
              {currentPlan.notStarted ? "Plan starts soon" : endingSoon ? "Ending soon" : "Active plan"}
            </span>
            <h2 className="mt-2 text-lg font-bold md:text-xl text-secondary">{currentPlan.label}</h2>
            <p className="mt-0.5 text-xs md:text-sm text-gray-500">
              {currentPlan.notStarted
                ? `Starts ${formatDay(currentPlan.startsOn)}`
                : `Started ${formatDay(currentPlan.startsOn)}`}
            </p>
          </div>
        </div>

        <div className="p-5 md:p-6">
          <p className="text-xs text-gray-500">Your subscription ends on</p>
          <p className="mt-1 text-base font-bold md:text-lg text-secondary">{formatDay(coveredUntil)}</p>
          {hasNextPlan && (
            <p className="mt-1 text-xs text-gray-500">
              Includes your next plan. This plan ends {formatDay(currentPlan.endsOn)}.
            </p>
          )}
        </div>

        <div className="p-5 md:p-6">
          <p className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold md:text-4xl text-secondary">
              {currentPlan.daysRemaining}
            </span>
            <span className="text-sm font-semibold text-gray-600">
              {currentPlan.daysRemaining === 1 ? "day" : "days"}{" "}
              {currentPlan.notStarted ? "of coverage" : "remaining"}
            </span>
          </p>
          <div aria-hidden="true" className="h-2 mt-3 overflow-hidden bg-gray-100 rounded-full">
            <div
              className={cn("h-full rounded-full", endingSoon ? "bg-amber-500" : "bg-green-500")}
              style={{width: `${percent}%`}}
            />
          </div>
          {endingSoon && (
            <p className="mt-2 text-xs font-medium text-amber-800">
              Renew now to keep using FastMet after it ends.
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Your current plan"
      className="flex items-start gap-4 p-5 bg-white border shadow-sm md:p-6 rounded-2xl border-amber-200"
    >
      <div className="flex items-center justify-center size-11 shrink-0 rounded-xl bg-amber-100 text-amber-700">
        <CircleAlert className="size-5" />
      </div>
      <div>
        <h2 className="text-base font-bold md:text-lg text-secondary">
          You don&apos;t have an active plan
        </h2>
        <p className="mt-1 text-xs text-gray-600 md:text-sm">
          Choose a plan below to start using FastMet as a partner-driver.
          {minStartDate &&
            ` Plans start counting on ${formatDay(minStartDate)} at the earliest, even if you subscribe earlier.`}
        </p>
      </div>
    </section>
  );
}
