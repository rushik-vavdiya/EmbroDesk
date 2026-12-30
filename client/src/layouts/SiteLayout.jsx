import { Suspense, lazy, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PageLoader } from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.js";
import { useErp } from "../context/BusinessProvider.jsx";
import { ROLES } from "../config/roles.js";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";

const AppHeader = lazy(() => import("./AppShell.jsx").then((m) => ({ default: m.WebsiteAppHeader })));

// The public website. A visitor gets the website header; a logged-in person keeps the same header as in the app.
export default function SiteLayout() {
  const { pathname } = useLocation(), { user } = useAuth(), erp = useErp();
  const signedIn = user && !user.mustChangePassword && !erp.loading && (erp.business || user.role === ROLES.SUPER_ADMIN);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { if (user) import("./AppShell.jsx"); }, [user]);
  // While a page loads, a full screen is kept free so the footer stays below and does not jump
  return (
    <div className="min-h-screen bg-white">
      {signedIn ? <Suspense fallback={<SiteHeader />}><AppHeader /></Suspense> : <SiteHeader />}
      <main><Suspense key={pathname} fallback={<div className="min-h-screen"><PageLoader /></div>}><Outlet /></Suspense></main>
      <SiteFooter />
    </div>
  );
}
