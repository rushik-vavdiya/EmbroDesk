import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PageLoader } from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.js";
import { useErp } from "../context/BusinessProvider.jsx";
import { ROLES } from "../config/roles.js";
import { AppHeader } from "./AppShell.jsx";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";

// The public website. A visitor gets the website header; a logged-in person keeps the same header as in the app.
export default function SiteLayout() {
  const { pathname } = useLocation(), { user } = useAuth(), erp = useErp();
  const signedIn = user && !user.mustChangePassword && !erp.loading && (erp.business || user.role === ROLES.SUPER_ADMIN);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen bg-white">
      {signedIn ? <AppHeader /> : <SiteHeader />}
      <main><Suspense key={pathname} fallback={<PageLoader />}><Outlet /></Suspense></main>
      <SiteFooter />
    </div>
  );
}
