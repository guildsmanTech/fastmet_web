import { useEffect, useState } from "react";
import { logo } from "@/constants/images";
import GeneralFAQModal from "./modals/GeneralFAQModal";
import CTAButton from "@/components/CTAButton";
import PageContainer from "./PageContainer";
import { Link, useLocation } from "react-router-dom";
import { BadgeCheck, Calculator, Menu, X } from "lucide-react";
import { useSubscriptionVisibility } from "@/hooks/useSubscriptionVisibility";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Delivery Services", to: "/delivery-services" },
  { label: "Partner-Drivers", to: "/partner-driver" },
  // Fleet is hidden until launch.
  // { label: "Fleet", to: "/fleet" },
  { label: "Blog", to: "/blog" },
  { label: "Contact Us", to: "/#contact" },
];

export default function Header() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { visible: subscriptionVisible } = useSubscriptionVisibility();

  // Close the drawer after any navigation (e.g. the Subscribe button).
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (to: string) => {
    // Hash links (e.g. "/#contact") scroll to a section; never mark them active.
    if (to.includes("#")) return false;
    return to === "/" ? pathname === "/" : pathname.startsWith(to);
  };

  return (
    <>
      <header className="md:py-4 py-3 z-50 bg-secondary text-white fixed top-0 left-0 right-0">
        <PageContainer className="flex items-center justify-between md:px-4 ">
          {/* ── Logo ──────────────────────────────────────────────────────── */}
          <Link
            to="/"
            className="flex gap-2 items-center"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={logo}
              alt="Fastmet Logo"
              className="size-8 lg:size-10 object-contain"
            />
            <span className="font-bold text-sm lg:text-2xl">FastMet</span>
          </Link>

          {/* ── Desktop nav ───────────────────────────────────────────────── */}
          <div className="hidden xl:flex items-center gap-6">
            <div className="flex items-center gap-5">
              {navLinks.map(({ label, to }) => (
                <Link
                  key={to}
                  to={to}
                  className={`text-sm font-semibold transition-colors relative pb-0.5 whitespace-nowrap ${
                    isActive(to)
                      ? "text-yellow-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-yellow-400 after:rounded-full"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div className="xl:flex hidden items-center gap-2 xl:gap-3 ">
            {subscriptionVisible && (
              <CTAButton
                to="/subscription"
                variant="driver"
                size="header"
                icon={BadgeCheck}
                title="Subscribe"
              >
                Get Subscription
              </CTAButton>
            )}
            <CTAButton
              to="/get-a-quote"
              variant="user-soft-border"
              size="header"
              icon={Calculator}
              title="Get a Quote"
            >
              Get a Quote
            </CTAButton>

            <div className="flex items-center gap-2 ml-2">
              <p className="text-sm font-semibold text-white/80">FAQs</p>
              <GeneralFAQModal />
            </div>
          </div>

          {/* ── Mobile right: Subscribe only + FAQs + hamburger ───────────── */}
          <div className="flex xl:hidden items-center gap-3">
            {subscriptionVisible && (
              <CTAButton
                to="/subscription"
                variant="driver"
                size="header"
                icon={BadgeCheck}
                title="Subscribe"
              >
                Subscribe
              </CTAButton>
            )}
            <GeneralFAQModal />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="text-white/80 hover:text-white transition-colors p-1"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </PageContainer>
      </header>

      {/* ── Mobile drawer ───────────────────────────────────────────────────── */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30 xl:hidden"
            onClick={() => setMenuOpen(false)}
          />
          {/* Panel */}
          <div className="fixed top-14 md:top-[72px] left-0 right-0 z-40 bg-secondary border-t border-white/10 xl:hidden px-6 py-4 space-y-1">
            {navLinks.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center justify-between w-full py-3 text-sm font-semibold border-b border-white/10 last:border-0 transition-colors ${
                  isActive(to)
                    ? "text-primary"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {label}
                {isActive(to) && (
                  <span className="size-1.5 rounded-full bg-primary" />
                )}
              </Link>
            ))}

            <div className="xl:hidden mt-8 flex flex-col gap-3">
              {subscriptionVisible && (
                <CTAButton
                  to="/subscription"
                  variant="driver"
                  size="md"
                  icon={BadgeCheck}
                  fullWidth
                >
                  Get Subscription
                </CTAButton>
              )}
              <CTAButton
                to="/get-a-quote"
                variant="user-soft-border"
                size="md"
                icon={Calculator}
                fullWidth
              >
                Get a Quote
              </CTAButton>
            </div>
          </div>
        </>
      )}
    </>
  );
}
