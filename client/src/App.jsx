import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PublicLayout from "./layouts/PublicLayout.jsx";
import SiteLayout from "./layouts/SiteLayout.jsx";
import Home from "./pages/Home.jsx";
import { PageLoader } from "./components/Spinner.jsx";
import { About, Contact, Faq, Feature, Features, HowItWorks } from "./site/pages.jsx";

const Approve = lazy(() => import("./pages/Approve.jsx"));
const Erp = lazy(() => import("./Erp.jsx"));

// Login, sign-up, verify, forgot and reset are a popup: any URL with ?auth=login opens it.
export default function App() {
  useTranslation(); // a new language redraws every screen
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        {/* The public website: open to everyone, no login needed */}
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/features/:topic" element={<Feature />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        <Route path="/approve/:token" element={<Approve />} />
        {[["login", "login"], ["register", "register"], ["forgot-password", "forgot"], ["verify-email", "verify"]].map(([path, view]) => <Route key={path} path={`/${path}`} element={<Navigate to={`/?auth=${view}`} replace />} />)}
      </Route>
      <Route path="*" element={<Suspense fallback={<PageLoader />}><Erp /></Suspense>} />
    </Routes>
  );
}
