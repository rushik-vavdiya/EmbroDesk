// App name shown across the site. Set VITE_APP_NAME in client/.env
export const APP_NAME = import.meta.env.VITE_APP_NAME || "Rushik Embroidery Work";

// Optional details for the website's contact page. Empty ones are not shown.
export const CONTACT = {
  phone: import.meta.env.VITE_CONTACT_PHONE || "",
  email: import.meta.env.VITE_CONTACT_EMAIL || "",
  address: import.meta.env.VITE_CONTACT_ADDRESS || "",
};
