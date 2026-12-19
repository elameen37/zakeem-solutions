import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { MobileTabBar } from "./MobileTabBar";
import { BackToTop } from "@/components/ui/BackToTop";
import { FontSizeControl } from "@/components/ui/FontSizeControl";
import { CookieConsentBanner } from "@/components/cookie/CookieConsentBanner";
import { FloatingFeedbackWidget } from "@/components/feedback/FloatingFeedbackWidget";

const GlobalSearchModal = React.lazy(() =>
  import("@/components/search/GlobalSearchModal").then((m) => ({ default: m.GlobalSearchModal }))
);
const ZakkyAIChatWidget = React.lazy(() =>
  import("@/components/zakky/ZakkyAIChatWidget").then((m) => ({ default: m.ZakkyAIChatWidget }))
);
import { useMaintenance } from "@/context/MaintenanceContext";
import { usePWA } from "@/context/PWAContext";
import { cn } from "@/lib/utils";
import { AdminMaintenanceBanner } from "@/components/maintenance/AdminMaintenanceBanner";
import { MaintenancePage } from "@/components/maintenance/MaintenancePage";
import { PWAUpdateToast } from "@/components/pwa/PWAUpdateToast";
import { PWAOfflineIndicator } from "@/components/pwa/PWAOfflineIndicator";
import { PWAInstallModal } from "@/components/pwa/PWAInstallModal";
import { PWAInstallInvitation } from "@/components/pwa/PWAInstallInvitation";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const { isMaintenanceActive } = useMaintenance();
  const { isOnline, reconnectedRecently } = usePWA();
  const showOfflineBanner = !isOnline || reconnectedRecently;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  // Intercept all public & client routes when maintenance mode is active
  // Retain /login, /zakeem-admin3100, and /reset-password so administrators can authenticate
  const normalizedPath = pathname.replace(/\/+$/, "").toLowerCase();
  if (
    isMaintenanceActive &&
    normalizedPath !== "/login" &&
    normalizedPath !== "/zakeem-admin3100" &&
    normalizedPath !== "/reset-password"
  ) {
    return <MaintenancePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)] selection:bg-[#e57804] selection:text-white transition-colors duration-200">
      <PWAOfflineIndicator />
      <AdminMaintenanceBanner />
      <Navbar />
      <main
        className={cn(
          "flex-1 pb-20 md:pb-0 transition-all duration-300",
          showOfflineBanner ? "pt-28 md:pt-32" : "pt-24 md:pt-28"
        )}
      >
        {children}
      </main>
      <Footer />
      <MobileTabBar />
      <BackToTop />
      <FloatingFeedbackWidget />
      <React.Suspense fallback={null}>
        <GlobalSearchModal />
        <ZakkyAIChatWidget />
      </React.Suspense>
      <FontSizeControl />
      <CookieConsentBanner />
      <PWAUpdateToast />
      <PWAInstallModal />
      <PWAInstallInvitation />
    </div>
  );
};