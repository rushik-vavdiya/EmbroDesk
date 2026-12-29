import { lazy, Suspense, useEffect } from "react";
import { Outlet } from "react-router-dom";
import useAuthModal from "../hooks/useAuthModal.js";

const AuthModal = lazy(() => import("../components/auth/AuthModal.jsx"));

export default function PublicLayout() {
  const { view } = useAuthModal();
  // Warm the login popup after the page is on screen, so the first click still opens at once
  useEffect(() => {
    const warm = () => { import("../components/auth/AuthModal.jsx"); };
    const idle = window.requestIdleCallback?.(warm, { timeout: 2500 });
    const timer = idle == null ? setTimeout(warm, 1800) : 0;
    return () => { if (idle != null) window.cancelIdleCallback?.(idle); else clearTimeout(timer); };
  }, []);
  return <><Outlet />{view ? <Suspense fallback={null}><AuthModal /></Suspense> : null}</>;
}
