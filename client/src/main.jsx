import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import { ready } from "./lib/i18n.js";
import { store } from "./store/index.js";
import AuthProvider from "./context/AuthProvider.jsx";
import BusinessProvider from "./context/BusinessProvider.jsx";
import { ConfirmHost } from "./components/ui/Confirm.jsx";
import LeaveGuard from "./components/ui/LeaveGuard.jsx";
import App from "./App.jsx";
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

await ready;
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>
);
