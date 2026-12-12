import {renderToStaticMarkup} from "react-dom/server";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {describe, expect, it} from "vitest";
import PrivacyPolicyPage from "@/pages/legal/PrivacyPolicy";

function renderLegalPage(type: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/legal/privacy-policy/${type}`]}>
      <Routes>
        <Route path="/legal/privacy-policy/:type" element={<PrivacyPolicyPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("centralized legal page", () => {
  it.each([
    ["user", "Privacy Policy", "FastMet User App"],
    ["driver", "Privacy Policy", "FastMet Driver App"],
    // Fleet is hidden until launch.
    // ["fleet", "Fleet Terms and Conditions", "Eligibility and authority"],
  ])("selects and displays the %s document from the URL", (type, title, text) => {
    const html = renderLegalPage(type);

    expect(html).toMatch(new RegExp(`aria-current="page"[^>]*href="/legal/privacy-policy/${type}"`));
    expect(html).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`));
    expect(html).toContain(text);
  });

  // Fleet is hidden until launch.
  // it("renders the Fleet section links and all nine terms sections", () => {
  //   const html = renderLegalPage("fleet");
  //   const sections = [...html.matchAll(/<section id="([^"]+)"/g)];
  //
  //   expect(sections).toHaveLength(9);
  //   for (const [, id] of sections) {
  //     expect(html).toContain(`href="#${id}"`);
  //   }
  //   expect(html).toContain("Read the current FastMet Privacy Policy");
  //   expect(html).toContain("https://privacy.gov.ph/data-privacy-act/");
  //   expect(html).toContain("The marked placeholders must be resolved before launch.");
  // });

  it("falls back to the User policy for an unknown document", () => {
    expect(renderLegalPage("unknown")).toContain("FastMet User App");
  });
});
