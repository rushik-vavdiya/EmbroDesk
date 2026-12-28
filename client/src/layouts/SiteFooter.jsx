// The footer of the website: the name, the pages, the features and how to reach us
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUp, LayoutGrid, Mail, MapPin, Phone } from "lucide-react";
import { APP_NAME, CONTACT } from "../config/app.js";
import { slug } from "../site/content.js";
import { GROUP_ICONS, HEADER_GROUPS } from "../site/HeaderMenus.jsx";
import LiveStitch from "../site/LiveStitch.jsx";
import { HOME } from "../site/home.js";
import { Cloth, Reveal } from "../site/motion.jsx";
import { useSite } from "../site/shared.jsx";
import { siteLinks } from "./SiteHeader.jsx";

const Title = ({ children }) => (
  <h2 className="text-sm font-semibold text-amber-300">{children}<span aria-hidden="true" className="mt-2 block w-10 border-t-2 border-dashed border-amber-300" /></h2>
);
const link = "group inline-flex min-h-9 items-center gap-2 text-sm text-teal-50/80 transition hover:text-white";
const Arrow = () => <ArrowRight aria-hidden="true" className="size-3.5 -translate-x-2 text-amber-300 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />;

export default function SiteFooter() {
  const { t, language, words } = useSite(), home = HOME[language];
  const reach = [
    [Phone, CONTACT.phone, `tel:${CONTACT.phone.replace(/\s/g, "")}`],
    [Mail, CONTACT.email, `mailto:${CONTACT.email}`],
    [MapPin, CONTACT.address],
  ].filter(([, value]) => value);
  return (
    <footer lang={language} className="hero relative overflow-hidden bg-teal-950 text-white">
      {/* a running stitch along the top edge */}
      <div aria-hidden="true" className="relative z-10 h-1 overflow-hidden">
        <div className="h-full w-[calc(100%+24px)] animate-thread bg-[repeating-linear-gradient(90deg,#fcd34d_0_14px,transparent_14px_24px)] will-change-transform" />
      </div>
      <Cloth />
      <div className={`relative mx-auto grid max-w-[1600px] gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 sm:py-16 lg:gap-12 ${reach.length ? "lg:grid-cols-[1.4fr_1fr_1fr_1fr]" : "lg:grid-cols-[1.6fr_1fr_1.2fr]"}`}>
        <Reveal>
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold"><LiveStitch design="lotus" className="w-20" />{APP_NAME}</Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-teal-50/70">{words.hero.text}</p>
          <Link to="/contact" className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-400 px-5 text-sm font-medium text-teal-950 transition duration-300 hover:-translate-y-0.5 hover:bg-amber-300">{home.faq.talk}<ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></Link>
        </Reveal>

        <Reveal delay={120} as="nav">
          <Title>{language === "gu" ? "પેજ" : "Pages"}</Title>
          <ul className="mt-4">{siteLinks(words).map(([to, label]) => <li key={to}><Link to={to} className={link}>{label}<Arrow /></Link></li>)}</ul>
        </Reveal>

        <Reveal delay={240} as="nav">
          <Title>{words.features}</Title>
          <ul className="mt-4 grid grid-cols-2 gap-x-4">
            {HEADER_GROUPS.map((g) => {
              const Icon = GROUP_ICONS[g.label] || LayoutGrid;
              return <li key={g.label}><Link to={`/features/${slug(g.items[0].to)}`} className={link}><Icon aria-hidden="true" className="size-4 shrink-0 text-teal-300 transition duration-300 group-hover:scale-125 group-hover:text-amber-300" />{t(g.label)}</Link></li>;
            })}
          </ul>
        </Reveal>

        {reach.length > 0 && (
          <Reveal delay={360}>
            <Title>{words.contactNav}</Title>
            <ul className="mt-4 space-y-3 text-sm text-teal-50/80">
              {reach.map(([Icon, value, href]) => <li key={value} className="flex gap-3"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-300" />{href ? <a href={href} className="break-all hover:text-white">{value}</a> : value}</li>)}
            </ul>
          </Reveal>
        )}
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 text-sm text-teal-50/70 sm:px-8">
          <p>© {new Date().getFullYear()} {APP_NAME}</p>
          <button type="button" aria-label={language === "gu" ? "ઉપર જાઓ" : "Back to top"} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25 transition hover:border-amber-300 hover:bg-white/10"><ArrowUp aria-hidden="true" className="size-5 transition group-hover:-translate-y-1 group-hover:text-amber-300" /></button>
        </div>
      </div>
    </footer>
  );
}
