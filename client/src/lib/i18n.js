import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { LANGUAGES, humanise, parseStrings } from "../../../shared/i18n/index.js";

// The English text is the key. Gujarati and Hindi load only when that language is used,
// so an English visit does not download and parse the whole dictionary first.
const KEY = "language";
const saved = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
export const LANGUAGE_NAMES = { en: "English", gu: "ગુજરાતી", hi: "हिन्दी" };

i18n.use(initReactI18next).init({
  resources: { en: { translation: {} }, gu: { translation: {} }, hi: { translation: {} } },
  lng: LANGUAGES.includes(saved) ? saved : "en", fallbackLng: false, keySeparator: false, nsSeparator: false,
  interpolation: { escapeValue: false }, returnEmptyString: false, showSupportNotice: false,
});
const apply = (lang) => { document.documentElement.lang = lang; try { localStorage.setItem(KEY, lang); } catch { /* private mode */ } };
apply(i18n.language);
i18n.on("languageChanged", apply);

let loading;
export const loadStrings = () => (loading ||= import("../../../shared/i18n/strings.txt?raw").then(({ default: strings }) => {
  const { gu, hi } = parseStrings(strings);
  i18n.addResourceBundle("gu", "translation", gu, true, true);
  i18n.addResourceBundle("hi", "translation", hi, true, true);
}).catch((error) => { loading = undefined; throw error; })); // a lost connection must not block the next try

const change = i18n.changeLanguage.bind(i18n);
let wanted; // the last choice wins, also when an earlier one is still loading
i18n.changeLanguage = async (lng, callback) => {
  wanted = lng;
  if (lng === "gu" || lng === "hi") await loadStrings();
  return wanted === lng ? change(lng, callback) : i18n.t;
};

export const ready = i18n.language === "en" ? Promise.resolve() : loadStrings();

export const t = (key, params) => (key ? i18n.t(key, params) : "");
export const code = (value) => (value === undefined || value === null || value === "" ? "" : t(humanise(value)));
export const lang = () => i18n.language;
export default i18n;
