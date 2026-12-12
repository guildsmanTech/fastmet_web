import PageMeta from "@/components/PageMeta";
import { pages } from "@/constants/pageMetadata";
import { Requirements } from "@/components/PartnerDriver/Requirements";
import { AcceptedVehicles } from "@/components/PartnerDriver/AcceptedVehicles";
import { Commission } from "@/components/PartnerDriver/GreaterManilaBanner";
import { DriverFAQ } from "@/components/PartnerDriver/Faq";
import { FinalCTA } from "@/components/PartnerDriver/FinalCTA";
import HeroSection from "@/components/PartnerDriver/HeroSection";
import WhyJoinNow from "@/components/PartnerDriver/WhyJoinNow";

export default function PartnerDriver() {
  return (
    <div className="flex flex-col gap-10">
      <PageMeta page={pages.partnerDriver} />
      <HeroSection />
      <WhyJoinNow />
      <AcceptedVehicles />
      <Requirements />
      <Commission />
      <DriverFAQ />
      <FinalCTA />
    </div>
  );
}
