import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RegistrationProgress from "@/components/fleet/RegistrationProgress";

describe("Fleet registration progress", () => {
  it("keeps stages neutral when registration has not been confirmed", () => {
    const html = renderToStaticMarkup(<RegistrationProgress />);
    expect(html).not.toContain('aria-current="step"');
    expect(html).not.toContain(", complete");
  });

  it.each([
    ["email", "Email verification", 1],
    ["review", "Application review", 2],
  ] as const)("marks only confirmed steps as complete at the %s stage", (stage, label, completeCount) => {
    const html = renderToStaticMarkup(<RegistrationProgress stage={stage} />);
    const current = html.match(/<li aria-current="step"[^>]*>.*?<\/li>/)?.[0];
    expect(current).toContain(label);
    expect(html.match(/, complete/g)).toHaveLength(completeCount);
  });
});
