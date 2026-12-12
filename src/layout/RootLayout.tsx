import {useEffect} from "react";
import Header from "@/components/Header";
import RewardModal from "@/components/modals/RewardModal";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import SharedFooter from "@/components/SharedFooter";
import {preloadRecaptchaV3} from "@/lib/recaptchaV3";
import {Outlet, useLocation} from "react-router-dom";

export default function RootLayout({fleetRegistrationStatus = false}: Readonly<{fleetRegistrationStatus?: boolean}>) {
  const {pathname} = useLocation();

  // Load v3 with ?render= before SPA pages inject v2, so Get Quote works
  // without a hard refresh after navigating from home/forms.
  useEffect(() => {
    if (fleetRegistrationStatus) {
      window.scrollTo({top: 0, left: 0, behavior: "instant"});
    }
  }, [fleetRegistrationStatus, pathname]);

  useEffect(() => {
    if (!fleetRegistrationStatus) preloadRecaptchaV3();
  }, [fleetRegistrationStatus]);

  const hideRewardModal =
    pathname.startsWith("/legal") ||
    pathname.startsWith("/fleet") ||
    pathname.startsWith("/blog") ||
    pathname.startsWith("/delete-account") ||
    pathname.startsWith("/subscription");
  return (
    <div className={fleetRegistrationStatus ? "relative flex min-h-dvh flex-col" : "relative"}>
      {!fleetRegistrationStatus && <ScrollToTop />}
      <Header />
      <main className={fleetRegistrationStatus ? "flex-1 bg-muted/60 pt-14 md:pt-16 lg:pt-18" : undefined}>
        <Outlet />
      </main>
      <SharedFooter />

      {!fleetRegistrationStatus && (hideRewardModal ? <ScrollToTopButton /> : <RewardModal />)}
    </div>
  );
}
