// The look and movement shared by Home, About, FAQ and Contact
import { useEffect, useId, useRef, useState } from "react";
import LiveStitch from "./LiveStitch.jsx";

const still = () => !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FROM = { up: "translate-y-8", left: "-translate-x-8", right: "translate-x-8", zoom: "scale-95", pop: "scale-50", draw: "origin-top scale-y-0" };

// Brings its content in the first time it scrolls into view
export function Reveal({ as: Tag = "div", from = "up", delay = 0, className = "", children }) {
  const ref = useRef(null), [shown, setShown] = useState(still);
  useEffect(() => {
    if (shown) return;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); seen.disconnect(); } }, { rootMargin: "0px 0px -40px 0px" });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [shown]);
  return <Tag ref={ref} onFocus={() => setShown(true)} style={{ transitionDelay: shown ? `${Math.min(delay, 450)}ms` : "0ms" }} className={`transition duration-500 ease-out ${shown ? "translate-0 scale-100 opacity-100" : `${FROM[from]} opacity-0`} ${className}`}>{children}</Tag>;
}

export const after = (ms) => ({ animationDelay: `${ms}ms` });

// The dark cloth behind every page's opening: a still stitch pattern and two slowly moving lights
export function Cloth() {
  const id = useId();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="absolute inset-0 size-full text-white/[0.07]">
        <defs>
          <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M32 8 L56 32 L32 56 L8 32 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="32" cy="32" r="3" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <div className="absolute -top-64 -right-48 size-[40rem] animate-drift bg-[radial-gradient(closest-side,rgb(20_184_166/0.4),transparent)] will-change-transform" />
      <div style={after(-7000)} className="absolute -bottom-72 -left-48 size-[40rem] animate-drift bg-[radial-gradient(closest-side,rgb(251_191_36/0.2),transparent)] will-change-transform" />
    </div>
  );
}

export const Eyebrow = ({ children, dark }) => (
  <p className={`flex items-center gap-3 text-sm font-semibold ${dark ? "text-amber-300" : "text-teal-800"}`}>
    <span aria-hidden="true" className={`w-10 border-t-2 border-dashed ${dark ? "border-amber-300" : "border-teal-700"}`} />{children}
  </p>
);

// The opening of About, FAQ and Contact
export function PageHero({ eyebrow, title, text, children, tall, art }) {
  return (
    <section className="relative overflow-hidden bg-teal-950 text-white">
      <Cloth />
      <div className={`relative mx-auto grid max-w-[1600px] items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_auto] ${tall ? "lg:pb-28" : ""}`}>
        <div className="max-w-3xl">
          <div className="animate-rise"><Eyebrow dark>{eyebrow}</Eyebrow></div>
          <h1 style={after(100)} className="mt-5 animate-rise text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl [&:lang(gu)]:leading-snug">{title}</h1>
          <p style={after(220)} className="mt-5 max-w-2xl animate-rise text-lg leading-relaxed text-teal-50/80">{text}</p>
          {children && <div style={after(340)} className="mt-8 animate-rise">{children}</div>}
        </div>
        <div style={after(150)} className="mr-6 hidden animate-enter-right lg:block xl:mr-20"><LiveStitch design={art} live className="w-80 xl:w-[27rem]" /></div>
      </div>
    </section>
  );
}

// A slow ribbon of words. The list is drawn twice so that it loops without a gap.
export function Ribbon({ items }) {
  return (
    <div className="overflow-hidden border-y border-teal-900 bg-teal-800 py-3 text-teal-50">
      <div className="flex w-max animate-ribbon will-change-transform hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy ? true : undefined} className="flex shrink-0">
            {items.map(([Icon, label]) => <li key={label} className="flex items-center gap-2.5 pr-12 text-sm font-medium whitespace-nowrap"><Icon aria-hidden="true" className="size-4 text-amber-300" />{label}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}
