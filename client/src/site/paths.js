// Address -> file in this folder and its export. Read by pages.jsx and by vite.config.js, which
// tells the browser to fetch the file of the opened address at once, without waiting for the main code.
export const PAGE_FILES = [
  ["^/features/?$", "Website", "Features"],
  ["^/features/[^/]+/?$", "Feature", "default"],
  ["^/how-it-works/?$", "Website", "HowItWorks"],
  ["^/about/?$", "About", "default"],
  ["^/faq/?$", "Info", "Faq"],
  ["^/contact/?$", "Info", "Contact"],
];

// Every address that is not part of the website
export const APP_PAGES = "^/(?!$|approve/|login|register|forgot-password|verify-email|features|how-it-works|about|faq|contact)";
