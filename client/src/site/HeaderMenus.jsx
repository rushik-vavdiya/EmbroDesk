// The header menus, used by the website and the app: one for each group of pages, each with its own dropdown.
// `to` turns a page into its address: the website shows the explanation page, the app opens the screen.
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Boxes, ChevronDown, ClipboardList, Cog, Factory, LayoutDashboard, Palette, Settings, Users, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { menuSections } from "../config/nav.js";
import { TOPICS, slug } from "./content.js";

export const HEADER_GROUPS = menuSections(() => true).map((g) => ({ ...g, items: g.items.filter((i) => TOPICS[i.to]) })).filter((g) => g.items.length);
// A picture beside each menu name, for people who find pictures faster than words
export const GROUP_ICONS = { Sales: ClipboardList, Design: Palette, Production: Factory, Machines: Cog, Stock: Boxes, Money: Wallet, People: Users, Office: Settings };
const feature = (path) => `/features/${slug(path)}`;
// A record page such as /orders/123 still belongs to Orders
const holds = (group, pathname, to) => group.items.some((i) => pathname === to(i.to) || pathname.startsWith(`${to(i.to)}/`));

function PageLink({ item, to }) {
  const { t } = useTranslation(), Icon = item.icon;
  return <NavLink to={to(item.to)} end={item.to === "/admin"} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] ${isActive ? "bg-teal-50 font-medium text-teal-900" : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"}`}><span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700"><Icon aria-hidden className="size-4" /></span>{t(item.label)}</NavLink>;
}

// Wide screens: a row of menus. Hover or click opens one dropdown at a time.
export function HeaderMenus({ label, groups = HEADER_GROUPS, to = feature, overview }) {
  const { t } = useTranslation(), { pathname, search } = useLocation();
  const [menu, setMenu] = useState(null); // { label, pinned, right }
  const fitsLeft = (el) => el.getBoundingClientRect().left + 288 <= window.innerWidth;
  const bar = useRef(null), timer = useRef(0);
  const close = () => { clearTimeout(timer.current); setMenu(null); };
  useEffect(close, [pathname, search]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!menu) return;
    const outside = (e) => !bar.current?.contains(e.target) && close();
    const esc = (e) => {
      if (e.key !== "Escape") return;
      if (bar.current?.contains(document.activeElement)) bar.current.querySelector('[aria-expanded="true"]')?.focus();
      close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", esc); };
  }, [menu]);

  const enter = (e, name) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    const right = !fitsLeft(e.currentTarget);
    setMenu((m) => (m?.label === name ? m : { label: name, pinned: false, right }));
  };
  const leave = (e) => {
    if (e.pointerType !== "mouse") return;
    timer.current = setTimeout(() => setMenu((m) => (m?.pinned ? m : null)), 150);
  };
  const toggle = (e, name) => {
    clearTimeout(timer.current);
    const right = !fitsLeft(e.currentTarget);
    setMenu((m) => (m?.label === name && m.pinned ? null : { label: name, pinned: true, right }));
  };

  return (
    <nav ref={bar} aria-label={label} onClick={(e) => e.target.closest("a") && close()} onBlur={(e) => e.relatedTarget && !bar.current.contains(e.relatedTarget) && close()} className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-0.5 px-5 xl:gap-x-1.5">
      {overview && <NavLink to={overview} className={({ isActive }) => `my-1.5 flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-white xl:px-3 xl:text-[15px] ${isActive ? "bg-white text-teal-900" : "bg-amber-400 text-teal-950 hover:bg-amber-300"}`}><LayoutDashboard aria-hidden className="size-4" />{t("Overview")}</NavLink>}
      {groups.map((g) => {
        const open = menu?.label === g.label, active = holds(g, pathname, to), id = `header-menu-${g.label}`, Icon = GROUP_ICONS[g.label] || Settings;
        return (
          <div key={g.label} className="relative py-1.5" onPointerEnter={(e) => enter(e, g.label)} onPointerLeave={leave}>
            <button type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={(e) => toggle(e, g.label)} className={`flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-white xl:px-3 xl:text-[15px] ${active || open ? "bg-white text-teal-900" : "text-teal-50 hover:bg-white/15 hover:text-white"}`}>
              <Icon aria-hidden className="hidden size-4 xl:block" />{t(g.label)}<ChevronDown aria-hidden className={`size-4 transition ${open ? "rotate-180" : ""}`} />
            </button>
            {open && (
              <div id={id} className={`absolute top-full z-10 w-72 animate-fade-in pt-2 ${menu.right ? "right-0" : "left-0"}`}>
                <ul className="max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl">
                  {g.items.map((item) => <li key={item.to}><PageLink item={item} to={to} /></li>)}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

// Narrow screens: the same menus, folding open inside the menu panel
export function HeaderMenusMobile({ groups = HEADER_GROUPS, to = feature, overview }) {
  const { t } = useTranslation(), { pathname } = useLocation();
  return (
    <div className="mt-3 divide-y divide-stone-100 rounded-xl border border-stone-200">
      {overview && <NavLink to={overview} className="flex min-h-12 items-center gap-2.5 px-3 font-semibold text-teal-900"><LayoutDashboard aria-hidden className="size-4" />{t("Overview")}</NavLink>}
      {groups.map((g) => (
        <details key={g.label} name="header-menu" open={holds(g, pathname, to)} className="group px-3">
          <summary className={`flex min-h-12 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden ${holds(g, pathname, to) ? "text-teal-900" : ""}`}>{t(g.label)}<ChevronDown aria-hidden className="size-4 text-stone-400 transition group-open:rotate-180" /></summary>
          <ul className="grid gap-x-3 pb-3 sm:grid-cols-2">{g.items.map((item) => <li key={item.to}><PageLink item={item} to={to} /></li>)}</ul>
        </details>
      ))}
    </div>
  );
}
