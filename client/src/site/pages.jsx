// The website pages that load on their own. A page whose file has arrived is drawn at once, with no loading step.
import { lazy, useState } from "react";
import { PAGE_FILES } from "./paths.js";

const FILES = { Website: () => import("./Website.jsx"), Feature: () => import("./Feature.jsx"), About: () => import("./About.jsx"), Info: () => import("./Info.jsx") };

const page = (file, name = "default") => {
  let Ready;
  const load = () => FILES[file]().then((m) => (Ready = m[name]));
  const Later = lazy(() => load().then((Found) => ({ default: Found })));
  function Page() {
    const [Shown] = useState(() => Ready || Later); // kept, so an open page is not built again
    return <Shown />;
  }
  return Object.assign(Page, { load, id: file + name });
};

export const Features = page("Website", "Features"), HowItWorks = page("Website", "HowItWorks");
export const Feature = page("Feature"), About = page("About"), Faq = page("Info", "Faq"), Contact = page("Info", "Contact");

// Before the first draw. A failed load is not final: the page itself tries again.
export const loadPage = (path) => {
  const found = PAGE_FILES.find(([pattern]) => new RegExp(pattern, "i").test(path));
  return found && [Features, HowItWorks, Feature, About, Faq, Contact].find((p) => p.id === found[1] + found[2]).load().catch(() => {});
};
