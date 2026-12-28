// Every page as plain headed lists. Used by the menu and by the home page.
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function MenuSections({ sections, to = (path) => path }) {
  const { t } = useTranslation();
  return (
    <div className="divide-y divide-stone-200">
      {sections.map((s) => (
        <section key={s.label} className="grid gap-2 py-4 md:grid-cols-[10rem_1fr] md:gap-6">
          <h2 className="text-base font-semibold md:pt-2.5">{t(s.label)}</h2>
          <ul className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {s.items.map(({ to: path, label, icon: Icon }) => (
              <li key={path}>
                <NavLink to={to(path)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-2 py-1.5 ${isActive ? "bg-teal-50 font-medium text-teal-900" : "text-stone-700 hover:bg-stone-100"}`}>
                  <Icon aria-hidden className="size-5 shrink-0 text-teal-700" />{t(label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
