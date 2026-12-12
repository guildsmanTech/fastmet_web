import FleetMeta from "@/components/fleet/FleetMeta";
import {fleetTerms} from "@/components/fleet/fleetMetadata";
import {fleetTermsContent} from "@/constants/fleetTerms";
import LegalContentRenderer from "@/components/LegalContentRenderer";
import PageMeta from "@/components/PageMeta";
import {pages} from "@/constants/pageMetadata";
import {userPrivacyPolicy, driverPrivacyPolicy} from "@/constants/legal";
import LegalTabsLayout from "@/layout/LegalTabsLayout";
import LegalTabsLayoutAppView from "@/layout/LegalTabsLayoutAppView";
import {slugify} from "@/utils/slugify";
import {Link, useParams} from "react-router-dom";

const CONTENT = {
  user: userPrivacyPolicy,
  driver: driverPrivacyPolicy,
  // Fleet is hidden until launch.
  // fleet: fleetTermsContent,
};

export default function PrivacyPolicyPage({appView = false}: Readonly<{appView?: boolean}>) {
  const {type} = useParams();
  const content = type && Object.hasOwn(CONTENT, type)
    ? CONTENT[type as keyof typeof CONTENT]
    : CONTENT.user;
  const isFleet = content === fleetTermsContent;
  const Layout = appView ? LegalTabsLayoutAppView : LegalTabsLayout;

  const toc = content.sections.map((s) => ({
    id: slugify(s.heading),
    label: s.heading.split(". ").slice(1).join(". ") || s.heading,
  }));

  return (
    <Layout
      title={isFleet ? content.title : "Privacy Policy"}
      lastUpdated={content.lastUpdated}
      basePath="/legal/privacy-policy"
      toc={toc}
      // showFleet
    >
      {!appView && !isFleet && (
        <PageMeta page={content === driverPrivacyPolicy ? pages.privacyDriver : pages.privacyUser} />
      )}
      {isFleet && (
        <>
          <FleetMeta {...fleetTerms} />
          <div className="mb-8 space-y-3 text-sm leading-relaxed text-gray-600">
            <Link to="/fleet" className="text-primary underline underline-offset-2">
              FastMet Fleet
            </Link>
            <p className="border-l-2 border-primary pl-3 font-medium">
              Draft for team and legal review. The marked placeholders must be resolved before launch.
            </p>
          </div>
        </>
      )}
      <LegalContentRenderer content={content} />
      {isFleet && (
        <Link
          to="/fleet/register"
          className="mt-8 inline-block text-sm font-semibold text-primary underline underline-offset-2"
        >
          Return to company registration
        </Link>
      )}
    </Layout>
  );
}
