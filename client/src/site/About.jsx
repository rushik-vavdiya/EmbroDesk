// The About page: who we are, what we believe and how we work with our customers
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Factory, Handshake, Quote, Shirt, Target, Truck } from "lucide-react";
import { APP_NAME } from "../config/app.js";
import { ABOUT } from "./about.js";
import { Eyebrow as Label, PageHero, Reveal } from "./motion.jsx";
import { useSite } from "./shared.jsx";

const named = (text) => text.replaceAll("{APP}", APP_NAME);
const wrap = "mx-auto max-w-[1600px] px-5 sm:px-8";

export default function About() {
  const { language } = useSite(), a = ABOUT[language];
  const purposeIcons = [Target, Compass], serveIcons = [Shirt, Factory, Truck, Handshake];
  return (
    <div lang={language} className="hero overflow-x-clip">
      <PageHero art="mandala" eyebrow={named(a.eyebrow)} title={a.title} text={named(a.text)} />

      <section className={`${wrap} grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-20`}>
        <Reveal from="left">
          <Label>{a.storyLabel}</Label>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance">{a.storyTitle}</h2>
          <blockquote className="mt-8 border-l-2 border-dashed border-teal-700 pl-6">
            <Quote aria-hidden className="size-6 text-teal-700" />
            <p className="mt-3 text-xl leading-relaxed font-medium text-teal-950">{a.quote}</p>
          </blockquote>
        </Reveal>
        <div className="max-w-3xl space-y-5 text-[17px] leading-8 text-stone-600 lg:pt-10">{a.story.map((p, i) => <Reveal as="p" key={p} from="right" delay={i * 120}>{named(p)}</Reveal>)}</div>
      </section>

      <section className="bg-stone-100">
        <div className={`${wrap} grid gap-px md:grid-cols-2`}>
          {a.purpose.map(([title, text], i) => {
            const Icon = purposeIcons[i];
            return (
              <Reveal key={title} delay={i * 150} className={`group py-12 sm:py-16 ${i ? "border-t border-stone-300 md:border-t-0 md:border-l md:pl-12" : "md:pr-12"}`}>
                <Icon aria-hidden className="size-8 text-teal-700 transition duration-500 group-hover:scale-125 group-hover:rotate-12" />
                <h2 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-3 text-lg leading-relaxed text-stone-600">{text}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-20`}>
        <Label>{a.serveLabel}</Label>
        <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-balance">{a.serveTitle}</h2>
        <ul className="mt-10 grid gap-x-12 sm:grid-cols-2">
          {a.serve.map(([title, text], i) => {
            const Icon = serveIcons[i];
            return (
              <Reveal as="li" key={title} delay={(i % 2) * 150} className="group flex gap-5 border-t border-stone-200 py-7">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-dashed border-teal-700 text-teal-700 transition duration-500 group-hover:rotate-[360deg] group-hover:border-solid group-hover:bg-teal-700 group-hover:text-white"><Icon aria-hidden className="size-5" /></span>
                <div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-1 leading-relaxed text-stone-600">{text}</p></div>
              </Reveal>
            );
          })}
        </ul>
      </section>

      <section className="bg-teal-50">
        <div className={`${wrap} grid gap-10 py-16 sm:py-20 lg:grid-cols-[20rem_1fr] lg:gap-16`}>
          <div className="lg:sticky lg:top-40 lg:self-start">
            <Label>{a.beliefLabel}</Label>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance">{a.beliefTitle}</h2>
          </div>
          <ol className="divide-y divide-teal-200">
            {a.beliefs.map(([title, text], i) => (
              <Reveal as="li" key={title} from="right" delay={i * 80} className="grid grid-cols-[3rem_1fr] gap-3 py-6 first:pt-0 last:pb-0">
                <span className="text-2xl font-semibold text-teal-700/50 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div><h3 className="text-lg font-semibold text-teal-950">{title}</h3><p className="mt-1 leading-relaxed text-stone-600">{text}</p></div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-20`}>
        <Label>{a.supportLabel}</Label>
        <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-balance">{a.supportTitle}</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {a.support.map(([title, text], i) => (
            <Reveal as="li" key={title} delay={i * 180} className="relative border-t-2 border-dashed border-teal-300 pt-6">
              <span aria-hidden className="absolute -top-[7px] left-0 size-3 rounded-full bg-teal-700 ring-4 ring-white" />
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-stone-600">{text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-t border-stone-200">
        <Reveal from="zoom" className={`${wrap} py-16 text-center sm:py-20`}>
          <h2 className="text-3xl font-semibold tracking-tight text-balance">{a.endTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-stone-600">{a.endText}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <Link to="/contact" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-teal-800 px-7 font-medium text-white transition hover:bg-teal-900">{a.contact}<ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-1" /></Link>
            <Link to="/how-it-works" className="link">{a.explore}</Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
