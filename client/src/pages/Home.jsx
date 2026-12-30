import { Link } from "react-router-dom";
import { ArrowRight, Languages, ShieldCheck, Smartphone } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import useAuthModal from "../hooks/useAuthModal.js";
import { landing } from "../lib/view.js";
import { slug } from "../site/content.js";
import HomeSections from "../site/HomeSections.jsx";
import { after, Cloth, Ribbon } from "../site/motion.jsx";
import LiveStitch from "../site/LiveStitch.jsx";
import { SCREENS, screenOf, useSite } from "../site/shared.jsx";

const STEPS = ["/designs", "/orders", "/production", "/challans", "/invoices"];
const POINT_ICONS = [Languages, Smartphone, ShieldCheck];
const big = "group inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 text-[15px] font-medium transition duration-200 hover:-translate-y-0.5 active:translate-y-0";
const solid = `${big} bg-amber-400 text-teal-950 hover:bg-amber-300 hover:shadow-lg hover:shadow-amber-400/30`;
const Nudge = () => <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-1" />;

function Hero() {
  const { user } = useAuth(), { openAuth } = useAuthModal(), { t, words } = useSite(), h = words.hero;
  return (
    <section className="relative overflow-hidden bg-teal-950 text-white">
      <Cloth />
      <div className="relative mx-auto grid max-w-[1600px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[calc(100dvh-7.5rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-teal-50">
            <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-amber-300 opacity-60" /><span className="relative size-2 rounded-full bg-amber-300" /></span>{h.badge}
          </p>
          <h1 style={after(50)} className="mt-5 animate-rise text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl xl:text-6xl [&:lang(gu)]:leading-snug">{h.title} <span style={after(300)} className="inline-block animate-rise text-amber-300">{h.accent}</span></h1>
          <p style={after(100)} className="mt-5 max-w-xl animate-rise text-base leading-relaxed text-teal-50/80 sm:text-lg">{h.text}</p>
          <div style={after(150)} className="mt-8 grid animate-rise gap-3 sm:flex">
            {user
              ? <Link to={landing(user.role)} className={solid}>{words.dashboard}<Nudge /></Link>
              : <button type="button" onClick={() => openAuth("register")} className={solid}>{t("Register your business")}<Nudge /></button>}
            <Link to="/how-it-works" className={`${big} border border-white/40 text-white hover:bg-white/10`}>{words.howNav}</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-teal-50/80">
            {h.points.map((p, i) => { const Icon = POINT_ICONS[i]; return <li key={i} style={after(350 + i * 100)} className={`flex animate-rise items-center gap-2 ${i ? "" : "language-names"}`}><Icon aria-hidden className="size-4 text-amber-300" />{p}</li>; })}
          </ul>
        </div>

        <div style={after(150)} className="w-full max-w-xl animate-enter-right justify-self-center lg:justify-self-end">
          <div className="rounded-2xl bg-white p-5 text-stone-900 shadow-xl shadow-black/20 sm:p-7">
            <div className="flex items-center gap-4">
              <LiveStitch live className="w-28 sm:w-40" />
              <div><h2 className="text-lg font-semibold">{h.cardTitle}</h2><p className="mt-1 text-sm leading-relaxed text-stone-600">{h.cardText}</p></div>
            </div>
            <ol className="relative mt-6 space-y-2 before:absolute before:top-6 before:bottom-6 before:left-[26px] before:origin-top before:animate-grow-down before:border-l-2 before:border-dashed before:border-teal-200 before:[animation-delay:400ms]">
              {STEPS.map((path, i) => {
                const s = screenOf(path), Icon = s.icon;
                return (
                  <li key={path} style={after(350 + i * 120)} className="relative animate-rise">
                    <span aria-hidden="true" style={after(1500 + i * 1800)} className="absolute inset-0 animate-step rounded-xl border border-teal-200 bg-teal-50 opacity-0" />
                    <Link to={`/features/${slug(path)}`} className="group relative flex items-center gap-3 rounded-xl border border-transparent p-2 transition hover:border-teal-200 hover:bg-teal-50">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white ring-4 ring-white"><Icon aria-hidden className="size-4" /></span>
                      <span className="min-w-0 flex-1 font-medium">{t(s.label)}</span>
                      <ArrowRight aria-hidden className="size-4 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-teal-700" />
                    </Link>
                  </li>
                );
              })}
            </ol>
            <Link to="/features" className="link group mt-4 inline-flex items-center gap-1.5 px-2 text-sm">{words.see}<Nudge /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// The front page of the website
export default function Home() {
  const { t, language } = useSite();
  const ribbon = SCREENS.filter((s) => !s.hidden).map((s) => [s.icon, t(s.label)]);
  return <div lang={language} className="hero"><Hero /><Ribbon items={ribbon} /><HomeSections /></div>;
}
