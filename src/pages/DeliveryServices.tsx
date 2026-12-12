import AvailableVehicles from "@/components/DeliveryServices/AvailableVehicles";
import BusinessDeliveryNeeds from "@/components/DeliveryServices/BusinessDeliveryNeeds";
import Documents from "@/components/DeliveryServices/Documents";
import AnoAngFastmet from "@/components/DeliveryServices/Fastmet";
import PaanoMagPreRegister from "@/components/DeliveryServices/PaanoMagPreRegister";
import PageMeta from "@/components/PageMeta";
import { pages } from "@/constants/pageMetadata";
import HeroSection from "@/components/DeliveryServices/HeroSection";
import FinalkCTA from "@/components/DeliveryServices/FinalCTA";

export default function DeliveryServices() {
  return (
    <div className="w-full flex flex-col">
      <PageMeta page={pages.deliveryServices} />
      <HeroSection />
      <AnoAngFastmet />
      <Documents />
      <AvailableVehicles />
      <PaanoMagPreRegister />
      <BusinessDeliveryNeeds />
      <FinalkCTA />
    </div>
  );
}
