// Website pages: all features, one feature, and how the system works
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import MenuSections from "../components/MenuSections.jsx";
import { menuSections } from "../config/nav.js";
import { useAuth } from "../context/AuthContext.js";
import useAuthModal from "../hooks/useAuthModal.js";
import { landing } from "../lib/view.js";
import { FLOW, TOPICS, slug } from "./content.js";
import { HOME } from "./home.js";
import { PageHero, Reveal } from "./motion.jsx";
import { Section, screenOf, useSite } from "./shared.jsx";

export function Features() {
  const { language, words } = useSite();
  return (
    <div lang={language}>
      <Section title={words.manage} text={words.manageText}>
        <MenuSections sections={menuSections(() => true).map((s) => ({ ...s, items: s.items.filter((i) => TOPICS[i.to]) }))} to={(path) => `/features/${slug(path)}`} />
      </Section>
    </div>
  );
}

// One job from start to money: a numbered line of steps down the page
export function HowItWorks() {
  const { t, language, words, rich } = useSite(), { user } = useAuth(), { openAuth } = useAuthModal();
  const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-amber-400 px-6 font-medium text-teal-950 transition hover:bg-amber-300";
  return (
    <div lang={language} className="hero overflow-x-clip bg-stone-50">
      <PageHero art="mandala" eyebrow={words.howNav} title={words.howTitle} text={words.howText}>
        <nav aria-label={words.flow}>
          <ol className="flex flex-wrap gap-2">
            {FLOW.map((path, i) => <li key={path}><a href={`#step-${i + 1}`} className="flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1.5 pr-4 pl-1.5 text-sm font-medium transition hover:bg-white/20"><span className="flex size-7 items-center justify-center rounded-full bg-amber-400 text-xs font-semibold text-teal-950">{i + 1}</span>{t(screenOf(path).label)}</a></li>)}
          </ol>
        </nav>
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <Reveal>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{words.flow}</h2>
          <p className="mt-2 text-stone-600 sm:text-lg">{words.flowText}</p>
        </Reveal>
        <ol className="mt-10">
          {FLOW.map((path, i) => {
            const screen = screenOf(path), topic = TOPICS[path][language], Icon = screen.icon;
            return (
              <li key={path} id={`step-${i + 1}`} className="relative scroll-mt-36 pb-6 sm:pl-20">
                {i < FLOW.length - 1 && <Reveal as="span" from="draw" delay={300} className="absolute top-12 bottom-0 left-6 hidden border-l-2 border-dashed border-teal-300 sm:block" />}
                <Reveal as="span" from="pop" className="absolute top-0 left-0 hidden size-12 items-center justify-center rounded-full bg-teal-700 text-lg font-semibold text-white ring-8 ring-stone-50 sm:flex"><span aria-hidden="true">{i + 1}</span></Reveal>
                <Reveal from="right" delay={120} className="panel group/step grid gap-6 p-5 hover:border-teal-700 hover:shadow-xl sm:p-7 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
                  <div>
                    <h3 className="flex items-center gap-3 text-xl font-semibold">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition duration-300 group-hover/step:rotate-6 group-hover/step:bg-teal-700 group-hover/step:text-white"><Icon aria-hidden="true" className="size-5" /></span>
                      <span><span className="text-teal-700 sm:sr-only">{i + 1}. </span>{t(screen.label)}</span>
                    </h3>
                    <p className="mt-3 leading-relaxed text-stone-600">{rich(topic.what)}</p>
                    <Link to={`/features/${slug(path)}`} className="link group mt-4 inline-flex items-center gap-1.5 text-sm">{HOME[language].look.open}<ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></Link>
                  </div>
                  <ol className="space-y-2.5">
                    {topic.steps.map((step, n) => (
                      <li key={n} className="flex gap-3 rounded-lg bg-stone-50 p-3 text-sm leading-relaxed text-stone-600">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed border-teal-700 text-xs font-semibold text-teal-800">{n + 1}</span><span>{rich(step)}</span>
                      </li>
                    ))}
                  </ol>
                </Reveal>
              </li>
            );
          })}
        </ol>
        <p className="rounded-xl border border-dashed border-teal-300 bg-teal-50 p-4 text-sm leading-relaxed text-stone-700 sm:ml-20">{rich(words.support)}</p>

        <Reveal className="mt-12 flex flex-col gap-6 rounded-2xl bg-teal-800 p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{words.ready}</h2><p className="mt-2 text-teal-50">{words.readyText}</p></div>
          <div className="grid shrink-0 gap-3 sm:flex">
            {user ? <Link to={landing(user.role)} className={action}>{words.dashboard}</Link> : <button type="button" onClick={() => openAuth("register")} className={action}>{t("Register your business")}</button>}
            <Link to="/contact" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/40 px-6 font-medium transition hover:bg-white/10">{words.contactNav}</Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
