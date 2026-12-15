import { byPath, SITE } from "./routes.js";

const setMeta = (selector, attr, key, value) => {
  let el = document.head.querySelector(selector);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  if (el.getAttribute("content") !== value) el.setAttribute("content", value);
};

// Keeps the title, description, canonical link and social tags in step with the page being shown,
// matching what the build step writes into each page's HTML. Pages without an entry are left alone.
export default function applySeo(pathname) {
  const r = byPath(pathname);
  if (!r) return;
  const canonicalUrl = `${SITE}${r.path}`;
  if (document.title !== r.title) document.title = r.title;
  setMeta('meta[name="description"]', "name", "description", r.description);
  setMeta('meta[property="og:title"]', "property", "og:title", r.title);
  setMeta('meta[property="og:description"]', "property", "og:description", r.description);
  setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", r.title);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", r.description);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
  if (link.getAttribute("href") !== canonicalUrl) link.setAttribute("href", canonicalUrl);
}
