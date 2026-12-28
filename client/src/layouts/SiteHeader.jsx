// Website header. Wide screens: a top row and a row of page menus. Narrow screens: a menu button.
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../components/Button.jsx";
import { APP_NAME } from "../config/app.js";
import { useAuth } from "../context/AuthContext.js";
import useAuthModal from "../hooks/useAuthModal.js";
import { LANGUAGE_NAMES } from "../lib/i18n.js";
import { landing } from "../lib/view.js";
import { HeaderMenus, HeaderMenusMobile } from "../site/HeaderMenus.jsx";
import { useSite } from "../site/shared.jsx";

export const Mark = () => (
  <svg aria-hidden="true" viewBox="-12 -12 24 24" className="size-8 shrink-0 rounded-lg bg-teal-700 p-1 text-white">
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="-4" x2="0" y2="-10" transform={`rotate(${i * 45})`} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />)}
  </svg>
);

// The website's own pages, shown on the top row of both headers
export const siteLinks = (words) => [["/", words.home], ["/how-it-works", words.howNav], ["/about", words.aboutNav], ["/faq", words.faqNav], ["/contact", words.contactNav]];

export default function SiteHeader() {
  const { user } = useAuth(), { openAuth } = useAuthModal(), { words } = useSite(), { t, i18n } = useTranslation(), { pathname, search } = useLocation();
  const [open, setOpen] = useState(false); // the small-screen menu
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  const link = ({ isActive }) => `rounded-lg px-1.5 py-2 text-sm font-medium whitespace-nowrap xl:px-3 xl:text-[15px] ${isActive ? "bg-teal-50 text-teal-900" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`;
  const language = <select aria-label={t("Language")} value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)} className="control h-10 w-auto py-0">{Object.entries(LANGUAGE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>;
  const account = user
    ? <Link to={landing(user.role)} className="inline-flex min-h-10 items-center justify-center rounded-md bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800">{words.dashboard}</Link>
    : <><Button variant="secondary" onClick={() => openAuth("login")}>{t("Log in")}</Button><Button onClick={() => openAuth("register")}>{t("Register your business")}</Button></>;
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white shadow-sm" onClick={(e) => e.target.closest("a") && setOpen(false)}>
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-2 px-4 sm:px-8 xl:gap-6">
        <Link to="/" title={APP_NAME} className="flex min-w-0 items-center gap-2.5 font-semibold"><Mark /><span className="truncate">{APP_NAME}</span></Link>
        <nav aria-label={t("Main menu")} className="hidden shrink-0 items-center gap-0.5 lg:flex xl:gap-1">
          {siteLinks(words).map(([to, label]) => <NavLink key={to} to={to} end className={link}>{label}</NavLink>)}
        </nav>
        <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">{language}{account}</div>
        <button type="button" aria-label={t(open ? "Close" : "Open the menu")} aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 lg:hidden">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
      </div>

      <div className="hidden bg-teal-800 lg:block"><HeaderMenus label={words.features} /></div>

      {open && <div aria-hidden="true" className="fixed inset-x-0 top-16 bottom-0 h-screen animate-fade-in bg-stone-950/30 lg:hidden" onClick={() => setOpen(false)} />}

      {open && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-stone-200 bg-white px-4 py-4 shadow-xl sm:px-8 lg:hidden">
          <nav aria-label={t("Main menu")}>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {siteLinks(words).map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `rounded-lg px-3 py-3 font-medium ${isActive ? "bg-teal-50 text-teal-900" : "hover:bg-stone-50"}`}>{label}</NavLink>)}
            </div>
            <HeaderMenusMobile />
          </nav>
          <div className="mt-4 grid gap-2 sm:flex sm:justify-end">{language}{account}</div>
        </div>
      )}
    </header>
  );
}
