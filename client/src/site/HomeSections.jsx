// The five sections below the home page hero
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeIndianRupee, Check, ChevronDown, ClipboardList, Cog, Factory, LayoutGrid, Moon, Sun, Truck, Wallet, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import useAuthModal from "../hooks/useAuthModal.js";
import { landing } from "../lib/view.js";
import { TOPICS, slug } from "./content.js";
import { GROUP_ICONS, HEADER_GROUPS } from "./HeaderMenus.jsx";
import { HOME } from "./home.js";
import { Eyebrow, Reveal } from "./motion.jsx";
import { screenOf, useSite } from "./shared.jsx";

const feature = (path) => `/features/${slug(path)}`;
const big = "group inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 text-[15px] font-medium transition duration-200 hover:-translate-y-0.5";
const Nudge = () => <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-1" />;

function useHome() {
  const site = useSite();
  return { ...site, home: HOME[site.language] };
}

function Block({ part, tone, children }) {
  return (
    <section className={tone ? "border-y border-stone-100 bg-stone-50" : "bg-white"}>
      <div className="mx-auto max-w-[1600px] px-5 py-14 sm:px-8 sm:py-20">
        <Reveal className="max-w-2xl">
          <Eyebrow>{part.eyebrow}</Eyebrow>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{part.title}</h2>
          <p className="mt-3 text-stone-600 sm:text-lg">{part.text}</p>
        </Reveal>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Change() {
  const c = useHome().home.change, icons = [ClipboardList, Cog, Wallet, BadgeIndianRupee];
  return (
    <Block part={c}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {c.items.map(([title, before, now], i) => {
          const Icon = icons[i];
          return (
            <Reveal as="li" key={i} from="zoom" delay={i * 120}>
              <div className="panel flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <h3 className="flex items-center gap-2.5 font-semibold"><span className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><Icon aria-hidden className="size-5" /></span>{title}</h3>
                <div className="mt-4 rounded-lg bg-stone-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-500"><X aria-hidden className="size-3.5 text-red-600" />{c.before}</p>
                  <p className="mt-1 text-sm leading-relaxed text-stone-500">{before}</p>
                </div>
                <div className="mt-2 flex-1 rounded-lg bg-teal-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-800"><Check aria-hidden className="size-3.5" />{c.after}</p>
                  <p className="mt-1 text-sm leading-relaxed text-teal-950">{now}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </Block>
  );
}

function Parts() {
  const { t, words, home } = useHome(), p = home.parts;
  return (
    <Block part={p} tone>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HEADER_GROUPS.map((g, i) => {
          const Icon = GROUP_ICONS[g.label] || LayoutGrid;
          return (
            <Reveal as="li" key={g.label} delay={(i % 4) * 80}>
              <Link to={feature(g.items[0].to)} className="panel group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-teal-700 hover:shadow-lg">
                <span className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition duration-300 group-hover:bg-teal-700 group-hover:text-white"><Icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 flex items-center justify-between gap-2 font-semibold">{t(g.label)}<span className="text-stone-300 transition group-hover:text-teal-700"><Nudge /></span></h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{p.groups[g.label] || g.items.map((x) => t(x.label)).join(", ")}</p>
              </Link>
            </Reveal>
          );
        })}
      </ul>
      <Link to="/features" className="link group mt-6 inline-flex items-center gap-1.5 text-sm">{words.see}<Nudge /></Link>
    </Block>
  );
}

const LOOKS = ["/designs", "/costing", "/orders", "/floor", "/materials", "/invoices", "/payroll"];

function Look() {
  const { t, language, rich, home } = useHome(), l = home.look, [path, setPath] = useState(LOOKS[0]);
  const s = screenOf(path), topic = TOPICS[path][language], Icon = s.icon;
  const keys = (e) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (LOOKS.indexOf(path) + move + LOOKS.length) % LOOKS.length;
    setPath(LOOKS[next]);
    e.currentTarget.children[next].focus();
  };
  return (
    <Block part={l}>
      <Reveal className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div role="tablist" aria-label={l.title} aria-orientation="vertical" onKeyDown={keys} className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1">
          {LOOKS.map((k) => {
            const item = screenOf(k), on = k === path;
            return (
              <button key={k} id={`look-${slug(k)}`} type="button" role="tab" aria-selected={on} aria-controls="look-panel" tabIndex={on ? 0 : -1} onClick={() => setPath(k)}
                className={`flex min-h-11 items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${on ? "border-teal-700 bg-teal-700 text-white" : "border-stone-200 bg-white text-stone-600 hover:border-teal-700 hover:text-stone-900 lg:border-transparent"}`}>
                <item.icon aria-hidden className="size-4 shrink-0" />{t(item.label)}
              </button>
            );
          })}
        </div>
        <div id="look-panel" role="tabpanel" aria-labelledby={`look-${slug(path)}`} className="rounded-2xl border border-stone-200 bg-stone-50 p-5 sm:p-8">
          <div key={path} className="animate-pop-in">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white"><Icon aria-hidden className="size-6" /></span>
              <div><h3 className="text-xl font-semibold">{t(s.label)}</h3><p className="mt-1 leading-relaxed text-stone-600">{rich(topic.what)}</p></div>
            </div>
            <ol className="mt-6 grid gap-3 md:grid-cols-2">
              {topic.steps.map((step, i) => (
                <li key={i} className="flex gap-3 rounded-lg border border-stone-200 bg-white p-4 text-sm leading-relaxed text-stone-600">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">{i + 1}</span><span>{rich(step)}</span>
                </li>
              ))}
            </ol>
            <Link to={feature(path)} className={`${big} mt-6 border border-stone-300 bg-white hover:border-teal-700`}>{l.open}<Nudge /></Link>
          </div>
        </div>
      </Reveal>
    </Block>
  );
}

function Day() {
  const { t, words, home } = useHome(), d = home.day, icons = [Sun, Factory, Truck, Moon];
  return (
    <Block part={d} tone>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.items.map(([when, title, text, paths], i) => {
          const Icon = icons[i];
          return (
            <Reveal as="li" key={i} delay={i * 100}>
              <div className="panel h-full p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-teal-800"><Icon aria-hidden className="size-4" />{when}</p>
                <h3 className="mt-2 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{text}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {paths.map((p) => { const s = screenOf(p); return <Link key={p} to={feature(p)} className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-teal-700 hover:text-teal-900"><s.icon aria-hidden className="size-3.5 text-teal-700" />{t(s.label)}</Link>; })}
                </div>
              </div>
            </Reveal>
          );
        })}
      </ol>
      <Reveal className="mt-10">
        <h3 className="text-lg font-semibold">{words.who}</h3>
        <ul className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
          {words.roles.map(([role, text]) => <li key={role} className="border-l-2 border-teal-700 pl-4"><p className="font-semibold">{role}</p><p className="mt-1 text-sm leading-relaxed text-stone-600">{text}</p></li>)}
        </ul>
      </Reveal>
    </Block>
  );
}

function Questions() {
  const { t, words, home } = useHome(), f = home.faq, { user } = useAuth(), { openAuth } = useAuthModal();
  const light = `${big} bg-white text-teal-900 hover:bg-teal-50`;
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1600px] px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <Reveal>
            <Eyebrow>{f.eyebrow}</Eyebrow>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{f.title}</h2>
            <p className="mt-3 text-stone-600 sm:text-lg">{f.text}</p>
            <Link to="/faq" className="link group mt-5 inline-flex items-center gap-1.5 text-sm">{f.all}<Nudge /></Link>
          </Reveal>
          <Reveal delay={100} className="panel divide-y divide-stone-100">
            {words.questions.map(([q, a]) => (
              <details key={q} className="smooth group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-medium hover:text-teal-900 [&::-webkit-details-marker]:hidden">{q}<ChevronDown aria-hidden className="size-5 shrink-0 text-stone-400 transition group-open:rotate-180 group-open:text-teal-700" /></summary>
                <p className="animate-fade-in px-5 pb-4 leading-relaxed text-stone-600">{a}</p>
              </details>
            ))}
          </Reveal>
        </div>
        <Reveal className="relative mt-14 overflow-hidden rounded-2xl bg-teal-800 p-7 text-white sm:p-12">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl"><h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{f.ctaTitle}</h2><p className="mt-2 text-teal-50">{f.ctaText}</p></div>
            <div className="grid shrink-0 gap-3 sm:flex">
              {user ? <Link to={landing(user.role)} className={light}>{words.dashboard}<Nudge /></Link> : <button type="button" onClick={() => openAuth("register")} className={light}>{t("Register your business")}<Nudge /></button>}
              <Link to="/contact" className={`${big} border border-white/40 text-white hover:bg-white/10`}>{f.talk}</Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomeSections() {
  return <><Change /><Parts /><Look /><Day /><Questions /></>;
}
