// Single source of truth for the contact points used by the CTAs.
// Override at build time with Cloudflare Pages environment variables.
const env = (typeof import.meta !== "undefined" && import.meta.env) || {};
export const WHATSAPP_NUMBER = (env.VITE_WHATSAPP_NUMBER || "918977944703").replace(/\D/g, "");
export const WHATSAPP_MESSAGE = "Hi Biz3X! I'd like to know more about your services.";
export const CONTACT_EMAIL = "biz3xofficial@gmail.com";
export const BOOKING_URL = env.VITE_BOOKING_URL || "https://cal.com/biz3xofficial/30min";
export const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
