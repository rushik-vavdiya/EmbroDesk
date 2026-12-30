import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Provider } from "react-redux";
import { useTranslation } from "react-i18next";
import { Bell, CircleHelp, Languages, LogOut, Menu as MenuIcon, Search, UserRound, X } from "lucide-react";
import toast from "react-hot-toast";
import Avatar from "../components/Avatar.jsx";
import RoleBadge from "../components/RoleBadge.jsx";
import { PageLoader } from "../components/Spinner.jsx";
import { Problem, Empty, Skeleton } from "../components/ui/index.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import { APP_NAME } from "../config/app.js";
import { ADMIN_NAV, menuSections } from "../config/nav.js";
import { ROLES } from "../config/roles.js";
import { useAuth } from "../context/AuthContext.js";
import { useErp } from "../context/BusinessProvider.jsx";
import { LANGUAGE_NAMES } from "../lib/i18n.js";
import { updateProfile } from "../api/auth.api.js";
import { send, store as data, useApi } from "../store/index.js";
import SetPassword from "../pages/SetPassword.jsx";
import Drawer from "../components/ui/Drawer.jsx";
import { HeaderMenus, HeaderMenusMobile } from "../site/HeaderMenus.jsx";
import { Mark, siteLinks } from "./SiteHeader.jsx";
import { TOPICS } from "../site/content.js";
import { GuideBody } from "../site/Guide.jsx";
import { useSite } from "../site/shared.jsx";

const useAway = (open, close) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const on = (e) => { if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) close(); };
    document.addEventListener("mousedown", on); document.addEventListener("keydown", on);
    return () => { document.removeEventListener("mousedown", on); document.removeEventListener("keydown", on); };
  }, [open]);
  return ref;
};
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } };

export default function AppShell() {
  const { user } = useAuth(), erp = useErp(), { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (user.mustChangePassword) return <SetPassword />;
  if (erp.loading) return <PageLoader />;
  if (user.role !== ROLES.SUPER_ADMIN && erp.error && !erp.business) return <div className="pt-20"><Problem error={erp.error} onRetry={erp.refetch} /></div>;
  const full = pathname.startsWith("/studio/") || pathname === "/operator";
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className={full ? "" : "mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:py-7"}>
        <ErrorBoundary key={pathname}><Suspense fallback={<Skeleton rows={8} />}><Outlet /></Suspense></ErrorBoundary>
      </main>
    </div>
  );
}

// On the website the header brings its own data store; inside the app Erp.jsx gives it
export const WebsiteAppHeader = () => <Provider store={data}><AppHeader /></Provider>;

// The header of every page for a logged-in person, in the app and on the website
export function AppHeader() {
  const { user } = useAuth(), erp = useErp(), { t } = useTranslation(), { pathname, search } = useLocation(), { words } = useSite();
  const [open, setOpen] = useState(false), [help, setHelp] = useState(null), admin = user.role === ROLES.SUPER_ADMIN;
  useEffect(() => { setOpen(false); setHelp(null); }, [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  // Only what this role may open
  const groups = admin ? ADMIN_NAV : menuSections(erp.can, user.role);
  const overview = !admin && erp.can("dashboard") ? "/dashboard" : undefined;
  const same = (path) => path, topLink = ({ isActive }) => `rounded-lg px-2 py-2 text-sm font-medium whitespace-nowrap xl:px-3 xl:text-[15px] ${isActive ? "bg-teal-50 text-teal-900" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`;
  const screen = `/${pathname.split("/")[1]}`;
  return (
    <>
  <header className={`no-print sticky top-0 z-20 border-b border-stone-200 bg-white shadow-sm ${pathname.startsWith("/studio/") ? "hidden" : ""}`} onClick={(e) => e.target.closest("a") && setOpen(false)}>
    <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-2 px-3 sm:px-8 lg:gap-3 xl:gap-6">
      <Link to={admin ? "/admin" : "/"} title={APP_NAME} className="flex min-w-0 items-center gap-2.5 text-xl font-bold tracking-tight"><Mark /><span className="truncate">{APP_NAME}</span></Link>
      {!admin && (
        <nav aria-label={t("Main menu")} className="hidden shrink-0 items-center gap-0.5 lg:flex xl:gap-1">
          {siteLinks(words).map(([to, label]) => <NavLink key={to} to={to} end className={topLink}>{label}</NavLink>)}
        </nav>
      )}
      {admin ? <span className="flex-1" /> : <div className="ml-auto hidden min-w-0 flex-1 justify-end md:flex"><GlobalSearch /></div>}
      <div className={`flex shrink-0 items-center gap-1 ${admin ? "" : "max-md:ml-auto"}`}>
        {!admin && TOPICS[screen] && <button type="button" onClick={() => setHelp(screen)} aria-label={t("Help for this page")} title={t("Help for this page")} className="rounded-md p-2 text-stone-600 hover:bg-stone-100"><CircleHelp className="size-5" /></button>}
        <LanguageSwitch />
        {!admin && <Notifications />}
        <UserMenu />
        <button type="button" aria-label={t(open ? "Close" : "Open the menu")} aria-expanded={open} onClick={() => setOpen(!open)} className="ml-1 flex size-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 lg:hidden">{open ? <X className="size-5" /> : <MenuIcon className="size-5" />}</button>
      </div>
    </div>
    <div className="hidden bg-teal-800 lg:block"><HeaderMenus label={t("Main menu")} groups={groups} to={same} overview={overview} /></div>
    {open && (
      <>
        <div aria-hidden="true" className="fixed inset-x-0 top-16 bottom-0 h-screen animate-fade-in bg-stone-950/30 lg:hidden" onClick={() => setOpen(false)} />
        <nav aria-label={t("Main menu")} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-stone-200 bg-white px-4 py-4 shadow-xl sm:px-8 lg:hidden">
          {!admin && (
            <>
              <div className="mb-3 md:hidden"><GlobalSearch /></div>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {siteLinks(words).map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `block rounded-lg px-3 py-3 font-medium ${isActive ? "bg-teal-50 text-teal-900" : "hover:bg-stone-50"}`}>{label}</NavLink>)}
              </div>
            </>
          )}
          <HeaderMenusMobile groups={groups} to={same} overview={overview} />
        </nav>
      </>
    )}
  </header>
      {help && <Drawer title={words.stepsTitle} onClose={() => setHelp(null)}><div className="px-5 pb-5"><GuideBody path={help} /></div></Drawer>}
    </>
  );
}

function GlobalSearch() {
  const { t } = useTranslation(), navigate = useNavigate(), [text, setText] = useState(""), [q, setQ] = useState(""), [open, setOpen] = useState(false), [at, setAt] = useState(0), ref = useAway(open, () => setOpen(false)), input = useRef(null);
  useEffect(() => { const timer = setTimeout(() => setQ(text.trim()), 250); return () => clearTimeout(timer); }, [text]);
  useEffect(() => { const on = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); input.current?.focus(); } }; document.addEventListener("keydown", on); return () => document.removeEventListener("keydown", on); }, []);
  const { data = [], isFetching } = useApi(q.length > 1 ? "/system/search" : null, { q }), show = open && q.length > 1;
  useEffect(() => setAt(0), [data]);
  const go = (r) => { setOpen(false); setText(""); input.current?.blur(); navigate(r.link); };
  const { code } = useErp();
  return (
    <div ref={ref} className="relative min-w-0 flex-1 sm:max-w-md">
      <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-stone-400" />
      <input ref={input} type="search" role="combobox" aria-expanded={show} aria-label={t("Search everything")} placeholder={t("Search orders, parties, designs…")} value={text} onFocus={() => setOpen(true)} onChange={(e) => { setText(e.target.value); setOpen(true); }}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAt(Math.min(data.length - 1, at + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setAt(Math.max(0, at - 1)); } if (e.key === "Enter" && data[at] && show) go(data[at]); }} className="control h-9 border-transparent bg-stone-100 pl-9" />
      {show && (
        <ul role="listbox" className="absolute z-30 mt-1.5 max-h-96 w-full min-w-72 overflow-y-auto rounded-lg border border-stone-200 bg-white py-1 shadow-xl">
          {data.length ? data.map((r, i) => <li key={r._id} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onMouseDown={(e) => { e.preventDefault(); go(r); }} className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 ${i === at ? "bg-teal-50" : ""}`}><span className="min-w-0"><span className="block truncate text-sm font-medium">{r.title}</span><span className="block truncate text-xs text-stone-500">{r.subtitle}</span></span><span className="shrink-0 text-xs text-stone-500">{code(r.module)}</span></li>) : <li className="px-3 py-3 text-sm text-stone-500">{t(isFetching ? "Searching…" : "No matches")}</li>}
        </ul>
      )}
    </div>
  );
}
function LanguageSwitch() {
  const { t, i18n } = useTranslation(), { user, updateSession } = useAuth();
  const change = (l) => { i18n.changeLanguage(l); if (user) updateProfile({ language: l }).then(({ user: u }) => updateSession({ user: u })).catch(() => {}); };
  return <label className="relative flex items-center text-stone-600"><Languages className="pointer-events-none absolute left-2 size-4" /><select aria-label={t("Language")} value={i18n.language} onChange={(e) => change(e.target.value)} className="h-9 w-10 appearance-none rounded-md bg-transparent pl-8 text-sm text-transparent hover:bg-stone-100 sm:w-auto sm:pr-3 sm:text-stone-700">{Object.entries(LANGUAGE_NAMES).map(([k, v]) => <option key={k} value={k} className="text-stone-900">{v}</option>)}</select></label>;
}
function Notifications() {
  const { t, date } = useErp(), [open, setOpen] = useState(false), ref = useAway(open, () => setOpen(false)), navigate = useNavigate(), { data } = useApi("/notifications", { limit: 20 });
  const read = (ids) => send("post", "/notifications/read", ids ? { ids } : {}).catch(() => {});
  return (
    <div ref={ref} className="relative">
      <button aria-label={t("Alerts")} aria-expanded={open} onClick={() => setOpen(!open)} className="relative rounded-md p-2 text-stone-600 hover:bg-stone-100"><Bell className="size-5" />{!!data?.unread && <span className="absolute top-1 right-1 min-w-4 rounded-full bg-red-700 px-1 text-center text-[10px] leading-4 font-semibold text-white">{data.unread > 99 ? "99+" : data.unread}</span>}</button>
      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-[min(22rem,calc(100vw-1.5rem))] rounded-lg border border-stone-200 bg-white shadow-xl max-sm:fixed max-sm:right-3">
          <div className="flex items-center justify-between border-b border-stone-200 px-4 py-2.5"><b className="text-sm font-semibold">{t("Alerts")}</b>{!!data?.unread && <button className="text-sm text-teal-800 hover:underline" onClick={() => read()}>{t("Mark all as read")}</button>}</div>
          <ul className="max-h-96 divide-y divide-stone-100 overflow-y-auto">
            {data?.items?.length ? data.items.map((n) => <li key={n._id}><button className="flex w-full gap-2.5 px-4 py-3 text-left hover:bg-stone-50" onClick={() => { setOpen(false); if (!n.readAt) read([n._id]); if (n.link) navigate(n.link); }}><span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.readAt ? "bg-stone-200" : n.severity === "error" ? "bg-red-600" : n.severity === "warning" ? "bg-amber-500" : "bg-teal-600"}`} /><span className="min-w-0"><span className={`block text-sm ${n.readAt ? "text-stone-600" : "font-medium"}`}>{n.message}</span><span className="text-xs text-stone-500">{date(n.createdAt, true)}</span></span></button></li>) : <li><Empty title="No alerts" icon={Bell} /></li>}
          </ul>
        </div>
      )}
    </div>
  );
}
function UserMenu() {
  const { t } = useTranslation(), { user, logout } = useAuth(), [open, setOpen] = useState(false), ref = useAway(open, () => setOpen(false)), navigate = useNavigate();
  const leave = async () => { navigate("/", { replace: true }); await logout(); toast.success(t("Logged out")); };
  return (
    <div ref={ref} className="relative">
      <button aria-haspopup="menu" aria-expanded={open} aria-label={t("Your account")} onClick={() => setOpen(!open)} className="flex items-center rounded-full p-0.5 hover:ring-2 hover:ring-stone-200"><Avatar user={user} size="sm" /></button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1.5 w-60 rounded-lg border border-stone-200 bg-white py-1.5 shadow-xl" onClick={() => setOpen(false)}>
          <div className="px-4 py-2"><p className="truncate text-sm font-medium">{user.name}</p><p className="mb-1.5 truncate text-xs text-stone-500">{user.email || user.phone}</p><RoleBadge role={user.role} /></div>
          <Link role="menuitem" to="/profile" className="mt-1 flex items-center gap-2 border-t border-stone-100 px-4 py-2.5 text-sm hover:bg-stone-50"><UserRound className="size-4" />{t("Profile")}</Link>
          <button role="menuitem" onClick={leave} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-stone-50"><LogOut className="size-4" />{t("Log out")}</button>
        </div>
      )}
    </div>
  );
}
