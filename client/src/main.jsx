import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ready } from "./lib/i18n.js";
import AuthProvider from "./context/AuthProvider.jsx";
import BusinessProvider, { loadData } from "./context/BusinessProvider.jsx";
import { ConfirmHost } from "./components/ui/Confirm.jsx";
import LeaveGuard from "./components/ui/LeaveGuard.jsx";
import App from "./App.jsx";
import { loadPage } from "./site/pages.jsx";
import { APP_PAGES } from "./site/paths.js";
import "./index.css";

// After a new deploy, an open tab asks for page files that are gone: load the new version.
// Only once in 10 seconds, so a real network problem cannot loop.
window.addEventListener("vite:preloadError", () => {
  if (Date.now() - Number(sessionStorage.getItem("reloaded")) < 10000) return;
  sessionStorage.setItem("reloaded", Date.now());
  window.location.reload();
});

// A data router, so leaving a page with unsaved changes can be stopped
const router = createBrowserRouter([{
  path: "*",
  element: (
    <AuthProvider>
      <BusinessProvider>
        <App />
        <LeaveGuard />
        <ConfirmHost />
        <Toaster position="bottom-center" toastOptions={{ className: "text-sm", style: { background: "#1c1917", color: "#fafaf9", borderRadius: "8px", padding: "10px 14px" } }} />
      </BusinessProvider>
    </AuthProvider>
  ),
}]);

// The page of this address is ready before the first draw, so the footer never shows first and then jumps
const path = window.location.pathname, page = loadPage(path);
// An address of the app itself: its code is asked for now, while the login is still being checked
if (new RegExp(APP_PAGES, "i").test(path)) for (const load of [import("./Erp.jsx"), loadData()]) load.catch(() => {});
await Promise.all([ready, page]);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
