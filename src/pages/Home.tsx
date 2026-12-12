// Fleet is hidden until launch.
// import FleetPromotion from "@/components/home/FleetPromotion";
import PageMeta from "@/components/PageMeta";
import { pages } from "@/constants/pageMetadata";
import LoaderModal from "@/components/modals/Loader";
import { useRegistrationCounts } from "@/hooks/useRegistrationQueries";
import { useVehicles } from "@/hooks/useVehicleQueries";
import ZeroCommission from "@/components/home/ZeroCommission";
import Registrations from "@/components/home/Registrations";
import ServiceDelivery from "@/components/home/ServiceDelivery";
import FareCalculator from "@/components/home/FareCalculator";
import HeroSection from "@/components/home/HeroSection";
import WhyFastMet from "@/components/home/WhyFastMet";
import JoinFastMet from "@/components/home/JoinFastmet";
import CoverageSection from "@/components/home/Coverage";
import ServiceAreas from "@/components/home/ServiceAreas";
import QuestionForm from "@/components/home/QuestionForm";
import ClosingCTA from "@/components/home/ClosingCTA";
// import ClosingCTA from "@/components/home/ClosingCTA";

// TAKE_NOTE: px-2 md:px-0 (OVERALL EACH SECTION)

export default function Home() {
  const { isPending: countsLoading } = useRegistrationCounts();
  const { isPending: vehiclesLoading } = useVehicles();

  return (
    <div className="flex overflow-x-hidden flex-col justify-center items-center w-full">
      <PageMeta page={pages.home} />
      <HeroSection />
      {/* <FleetPromotion /> Fleet is hidden until launch. */}
      <WhyFastMet />
      <ZeroCommission /> {/* <UserDriverSplit /> */}
      <ServiceDelivery /> {/* <CoverageExplainer /> */}
      <FareCalculator />
      <JoinFastMet />
      <CoverageSection />
      <ServiceAreas />
      <Registrations />
      <QuestionForm />
      <ClosingCTA /> 
      <LoaderModal open={countsLoading || vehiclesLoading} />
    </div>
  );
}
