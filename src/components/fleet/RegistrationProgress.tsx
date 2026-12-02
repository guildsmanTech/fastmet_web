import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  "Registration",
  "Email verification",
  "Application review",
  "Decision",
];
const stageIndex = { email: 1, review: 2 };
export type RegistrationStage = "email" | "review";

export default function RegistrationProgress({
  stage,
}: Readonly<{ stage?: RegistrationStage }>) {
  const activeIndex = stage ? stageIndex[stage] : -1;

  return (
    <ol
      aria-label="Fleet registration progress"
      className="grid grid-cols-2 gap-y-4 border-b border-border bg-muted/30 px-5 py-4 min-[400px]:grid-cols-4 sm:px-8 sm:py-5"
    >
      {steps.map((label, index) => {
        const completed = index < activeIndex;
        const current = index === activeIndex;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={cn(
              "relative flex min-w-0 flex-col items-center gap-2 px-1 text-center text-xs leading-snug",
              "min-[400px]:not-last:before:absolute min-[400px]:not-last:before:inset-s-1/2 min-[400px]:not-last:before:top-3.5 min-[400px]:not-last:before:w-full min-[400px]:not-last:before:border-t min-[400px]:not-last:before:border-border",
              completed && "min-[400px]:not-last:before:border-green-600/50",
              current || completed
                ? "font-semibold text-foreground"
                : "font-medium text-muted-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                completed &&
                  "border-green-700 bg-green-50 text-green-800 dark:border-green-400 dark:bg-green-950 dark:text-green-300",
                current && "border-primary bg-primary text-primary-foreground",
                !completed && !current && "border-border bg-card",
              )}
            >
              {completed ? <Check className="size-4" /> : index + 1}
            </span>
            <span>
              {label}
              {completed && <span className="sr-only">, complete</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
