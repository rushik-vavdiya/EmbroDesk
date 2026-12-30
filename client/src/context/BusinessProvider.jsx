import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { dayKey, formatDate, formatMoney, formatNumber } from "../../../shared/format.js";
import { code } from "../lib/i18n.js";
import { ROLES } from "../config/roles.js";
import { useAuth } from "./AuthContext.js";

// Loaded by hand, not with lazy(): React holds a lazy part back for a moment, which would delay the business profile
let Loaded;
export const loadData = () => import("./BusinessData.jsx").then((m) => (Loaded = m.default));
const Context = createContext(null);
// const { can, money, date, business, settings } = useErp();
export const useErp = () => useContext(Context);

export default function BusinessProvider({ children }) {
  const { user } = useAuth(), { t, i18n } = useTranslation(), language = i18n.language;
  const active = !!user?.businessId && !user.mustChangePassword, id = user?.id;
  // BusinessData reports what it fetched, with the person it belongs to. It stays after a logout, to clear that person's records.
  const [got, setGot] = useState(null), used = useRef(false), mine = active && got?.id === id ? got : null;
  if (user) used.current = true;
  const [BusinessData, setBusinessData] = useState(() => Loaded);
  useEffect(() => { if (user && !BusinessData) loadData().then((found) => setBusinessData(() => found)).catch(() => {}); }, [user, BusinessData]);
  const { profile, error, refetch } = mine || {}, isLoading = !mine || mine.isLoading;

  const formats = useCallback(() => {
    const b = profile?.business || {}, timeZone = b.timeZone || "Asia/Kolkata", currency = b.currency || "INR";
    return {
      money: (v, decimals) => (v === undefined || v === null ? "" : formatMoney(v, { currency, decimals })), num: (v, digits) => (v === undefined || v === null ? "" : formatNumber(v, digits)),
      // A plain calendar day has no time zone; a timestamp is shown in the business's zone
      date: (v, time) => formatDate(v, { lang: language, timeZone: /^\d{4}-\d{2}-\d{2}$/.test(v) ? "UTC" : timeZone, time }), today: dayKey(new Date(), timeZone), timeZone,
    };
  }, [profile, language]);
  const value = useMemo(() => {
    const permissions = profile?.permissions || {}, can = (module, action = "view") => !!permissions[module]?.includes(action);
    return { ...formats(), t, code, language, user, business: profile?.business, settings: profile?.settings, branches: profile?.branches || [], can, isOwner: user?.role === ROLES.OWNER, seesMoney: ["costing", "invoices", "quotations"].some((m) => can(m)), loading: active && isLoading, error, refetch };
  }, [formats, profile, t, language, user, active, isLoading, error, refetch]);
  return <Context.Provider value={value}>{children}{used.current && BusinessData && <BusinessData id={id} active={active} onChange={setGot} />}</Context.Provider>;
}
