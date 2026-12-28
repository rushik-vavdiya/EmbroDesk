// Website pages: Contact and FAQ
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, CircleCheck, CircleHelp, HandHelping, Mail, MapPin, MonitorPlay, Phone, Search, Send, Settings, Wrench } from "lucide-react";
import { api } from "../api/client.js";
import Button from "../components/Button.jsx";
import { APP_NAME, CONTACT } from "../config/app.js";
import { useAuth } from "../context/AuthContext.js";
import { useErp } from "../context/BusinessProvider.jsx";
import useAuthModal from "../hooks/useAuthModal.js";
import { getErrorMessage, getFieldErrors } from "../utils/errors.js";
import { INFO } from "./info.js";
import { PageHero, Reveal } from "./motion.jsx";
import { useSite } from "./shared.jsx";

const named = (text) => text.replaceAll("{APP}", APP_NAME);
const big = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium";

function useInfo() {
  const site = useSite();
  return { ...site, info: INFO[site.language] };
}

const IconBox = ({ icon: Icon }) => <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Icon aria-hidden className="size-5" /></span>;

const Hero = ({ page, tall, art, children }) => <PageHero art={art} eyebrow={page.eyebrow} title={page.title} text={named(page.text)} tall={tall}>{children}</PageHero>;

function Closing({ title, text, children }) {
  return (
    <Reveal from="zoom" className="mx-auto max-w-[1600px] px-5 pb-12 sm:px-8 sm:pb-16">
      <div className="flex flex-col gap-5 rounded-xl bg-teal-800 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div><h2 className="text-2xl font-semibold tracking-tight">{title}</h2><p className="mt-1 text-teal-50">{text}</p></div>
        <div className="grid shrink-0 gap-2 sm:flex">{children}</div>
      </div>
    </Reveal>
  );
}
const light = `${big} bg-white text-teal-900 hover:bg-teal-50`;

const EMPTY = { name: "", phone: "", email: "", business: "", city: "", topic: "demo", message: "", trap: "" };

function check(v) {
  const bad = [];
  if (v.name.trim().length < 2) bad.push("name");
  if (!/^\+?[1-9]\d{9,14}$/.test(v.phone.trim().replace(/[\s()-]/g, ""))) bad.push("phone");
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) bad.push("email");
  if (v.message.trim().length < 5) bad.push("message");
  return bad;
}

function Field({ label, required, optional, error, className = "", children }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">{label}{required ? <span className="text-red-700"> *</span> : <span className="font-normal text-stone-400"> ({optional})</span>}</label>
      {children({ id, required, "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : undefined, className: `control h-11 ${error ? "control-error" : ""}` })}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">{error}</p>}
    </div>
  );
}

function ContactForm() {
  const { user } = useAuth(), erp = useErp(), { info } = useInfo(), c = info.contact;
  const fresh = () => ({ ...EMPTY, name: user?.name || "", phone: user?.phone || "", email: user?.email || "", business: (user && erp?.business?.name) || "", topic: user ? "help" : "demo" });
  const [v, setV] = useState(fresh), [errors, setErrors] = useState({}), [problem, setProblem] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const bind = (key) => ({ name: key, value: v[key], onChange: (e) => { setV((o) => ({ ...o, [key]: e.target.value })); setErrors((o) => ({ ...o, [key]: undefined })); } });
  const field = (key, required) => ({ label: c[key], required, optional: c.optional, error: errors[key] === true ? c.errors[key] : errors[key] });

  const submit = async (e) => {
    e.preventDefault();
    setProblem("");
    const bad = check(v);
    if (bad.length) {
      setErrors(Object.fromEntries(bad.map((k) => [k, true])));
      e.currentTarget.elements[bad[0]]?.focus();
      return;
    }
    setBusy(true);
    try { await api.post("/public/contact", v); setDone(true); setV(fresh()); }
    catch (err) {
      const fields = getFieldErrors(err);
      setErrors(Object.fromEntries(Object.entries(fields).map(([k, m]) => [k, c.errors[k] ? true : m])));
      if (!Object.keys(fields).some((k) => k in EMPTY)) setProblem(getErrorMessage(err));
    } finally { setBusy(false); }
  };

  if (done) return (
    <div role="status" className="flex min-h-80 flex-col items-center justify-center text-center">
      <CircleCheck aria-hidden className="size-16 animate-bounce-in text-teal-700" />
      <h2 className="mt-4 text-xl font-semibold">{c.doneTitle}</h2>
      <p className="mt-2 max-w-md text-stone-600">{c.doneText}</p>
      <Button className="mt-6" size="lg" variant="secondary" onClick={() => setDone(false)}>{c.again}</Button>
    </div>
  );

  return (
    <form noValidate onSubmit={submit}>
      <h2 className="text-xl font-semibold">{c.formTitle}</h2>
      <p className="mt-1 mb-6 text-sm text-stone-500">{c.formText}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field {...field("name", true)}>{(p) => <input {...p} {...bind("name")} autoComplete="name" maxLength={60} />}</Field>
        <Field {...field("phone", true)}>{(p) => <input {...p} {...bind("phone")} type="tel" autoComplete="tel" maxLength={20} placeholder="98765 43210" />}</Field>
        <Field {...field("email")}>{(p) => <input {...p} {...bind("email")} type="email" autoComplete="email" maxLength={120} />}</Field>
        <Field {...field("business")}>{(p) => <input {...p} {...bind("business")} autoComplete="organization" maxLength={120} />}</Field>
        <Field {...field("city")}>{(p) => <input {...p} {...bind("city")} autoComplete="address-level2" maxLength={80} />}</Field>
        <Field {...field("topic", true)}>{(p) => <select {...p} {...bind("topic")}>{Object.entries(c.topics).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}</Field>
        <Field {...field("message", true)} className="sm:col-span-2">{(p) => <textarea {...p} {...bind("message")} rows={5} maxLength={2000} placeholder={c.placeholder} className={`${p.className.replace("h-11", "h-auto")} py-2.5`} />}</Field>
      </div>
      <input {...bind("trap")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      {problem && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{problem}</p>}
      <Button type="submit" size="lg" loading={busy} className="mt-6 max-sm:w-full">{!busy && <Send aria-hidden className="size-4" />}{c.send}</Button>
    </form>
  );
}

export function Contact() {
  const { t, language, info } = useInfo(), c = info.contact, { user } = useAuth(), { openAuth } = useAuthModal();
  const reach = [
    CONTACT.phone && [Phone, c.phone, CONTACT.phone, `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`],
    CONTACT.email && [Mail, c.email, CONTACT.email, `mailto:${CONTACT.email}`],
    CONTACT.address && [MapPin, c.address, CONTACT.address],
  ].filter(Boolean);
  const icons = [MonitorPlay, Settings, Wrench];
  return (
    <div lang={language} className="hero overflow-x-clip bg-stone-50">
      <Hero page={c} art="peacock" tall />
      <div>
        <div className="relative mx-auto grid max-w-[1600px] items-start gap-6 px-5 py-10 sm:px-8 sm:py-14 lg:-mt-16 lg:pt-0 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Reveal as="section" className="panel relative overflow-hidden p-5 shadow-xl shadow-teal-950/10 sm:p-8"><ContactForm /></Reveal>
          <Reveal as="aside" from="right" delay={150} className="space-y-4">
            {reach.length > 0 && (
              <div className="panel p-5 sm:p-6">
                <h2 className="font-semibold">{c.reach}</h2>
                <ul className="mt-4 space-y-4">{reach.map(([Icon, label, value, href]) => (
                  <li key={label} className="flex items-start gap-3"><IconBox icon={Icon} /><div className="min-w-0"><p className="text-xs text-stone-500">{label}</p>{href ? <a href={href} className="link break-words">{value}</a> : <p className="text-sm">{value}</p>}</div></li>
                ))}</ul>
              </div>
            )}
            <div className="panel p-5 sm:p-6">
              <h2 className="font-semibold">{c.helpTitle}</h2>
              <ul className="mt-4 space-y-4">{c.help.map(([title, text], i) => (
                <li key={title} className="flex items-start gap-3 rounded-lg transition duration-300 hover:translate-x-1"><IconBox icon={icons[i]} /><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-0.5 text-sm leading-relaxed text-stone-600">{text}</p></div></li>
              ))}</ul>
            </div>
            <div className="rounded-lg border border-teal-200 bg-teal-50 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-semibold text-teal-900"><CircleHelp aria-hidden className="size-5" />{c.quickTitle}</h2>
              <p className="mt-1 text-sm text-teal-900/80">{c.quickText}</p>
              <Link to="/faq" className="link mt-3 inline-flex items-center gap-1.5 text-sm">{c.quickLink}<ArrowRight aria-hidden className="size-4" /></Link>
            </div>
            {!user && (
              <div className="panel p-5 sm:p-6">
                <h2 className="font-semibold">{c.accountTitle}</h2>
                <p className="mt-1 text-sm text-stone-600">{c.accountText}</p>
                <Button className="mt-4" variant="secondary" onClick={() => openAuth("login")}>{t("Log in")}</Button>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const { t, language, rich, info } = useInfo(), f = info.faq;
  const [query, setQuery] = useState(""), [tab, setTab] = useState(-1);
  const plain = (s) => named(s).replace(/\{([^}]+)\}/g, (_, w) => t(w)).toLowerCase();
  const q = query.trim().toLowerCase();
  const groups = f.groups.map(([title, list], i) => ({ title, i, list: list.filter(([a, b]) => !q || plain(`${a} ${b}`).includes(q)) })).filter((g) => (tab < 0 || g.i === tab) && g.list.length);
  const pill = (on) => `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition duration-300 hover:-translate-y-0.5 ${on ? "border-teal-700 bg-teal-700 text-white" : "border-stone-200 bg-white text-stone-600 hover:border-teal-700 hover:text-stone-900"}`;
  return (
    <div lang={language} className="hero">
      <Hero page={f} art="lotus">
        <div className="relative max-w-xl text-stone-900">
          <Search aria-hidden className="pointer-events-none absolute top-4 left-3.5 size-4 text-stone-400" />
          <input type="search" aria-label={f.search} placeholder={f.search} value={query} onChange={(e) => setQuery(e.target.value)} className="control h-12 pl-10 shadow-xl" />
        </div>
      </Hero>

      <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          <button type="button" aria-pressed={tab < 0} onClick={() => setTab(-1)} className={pill(tab < 0)}>{f.all}</button>
          {f.groups.map(([title], i) => <button key={i} type="button" aria-pressed={tab === i} onClick={() => setTab(i)} className={pill(tab === i)}>{title}</button>)}
        </div>

        {groups.length ? (
          <div className="space-y-10">
            {groups.map((g) => (
              <Reveal as="section" key={g.i} className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
                <h2 className="text-xl font-semibold tracking-tight lg:pt-3">{g.title}</h2>
                <div className="panel divide-y divide-stone-100">
                  {g.list.map(([question, answer]) => (
                    <details key={question} className="smooth group transition-colors open:bg-teal-50/60">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-medium hover:text-teal-900 [&::-webkit-details-marker]:hidden">{named(question)}<ChevronDown aria-hidden className="size-5 shrink-0 text-stone-400 transition group-open:rotate-180 group-open:text-teal-700" /></summary>
                      <p className="px-5 pb-4 leading-relaxed text-stone-600">{rich(named(answer))}</p>
                    </details>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="panel p-10 text-center">
            <p className="text-stone-600">{f.none}</p>
            <Button className="mt-4" variant="secondary" onClick={() => { setQuery(""); setTab(-1); }}>{f.clear}</Button>
          </div>
        )}
      </div>

      <Closing title={f.moreTitle} text={f.moreText}>
        <Link to="/contact" className={light}><HandHelping aria-hidden className="size-4" />{f.moreLink}</Link>
      </Closing>
    </div>
  );
}
