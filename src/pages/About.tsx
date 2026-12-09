import PageMeta from "@/components/PageMeta";
import { pages } from "@/constants/pageMetadata";
import Coverage from "@/components/about/Coverage";
import JoinFastMet from "@/components/about/Join";
import MissionVision from "@/components/about/MissionVision";
import OurValues from "@/components/about/Values";
import Founder from "@/components/about/Founder";
import HeroSection from "@/components/about/HeroSection";
import RightVehicle from "@/components/about/RightVehicle";
import BetterRoute from "@/components/about/BetterRoute";

export default function About() {
  return (
    <div className="w-full flex flex-col">
      <PageMeta page={pages.about} />
      <HeroSection />
      <RightVehicle />
      <BetterRoute />
      <MissionVision />
      <OurValues />
      <Founder />
      <Coverage />
      <JoinFastMet />
    </div>
  );
}
