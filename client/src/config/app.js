// The app's name, the same before and after login. Also written in index.html.
export const APP_NAME = "EmbroDesk";

// Optional details for the website's contact page. Empty ones are not shown.
export const CONTACT = {
  phone: import.meta.env.VITE_CONTACT_PHONE || "",
  email: import.meta.env.VITE_CONTACT_EMAIL || "",
  address: import.meta.env.VITE_CONTACT_ADDRESS || "",
};
