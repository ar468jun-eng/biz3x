import { useEffect } from "react";

// Fades up every `.rd-rv` element inside the page as it scrolls into view.
// Visitors who prefer reduced motion see everything immediately (see redesign.css).
export default function useReveal(deps = []) {
  useEffect(() => {
    const items = document.querySelectorAll(".rd-rv:not(.rd-in)");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("rd-in"));
      return undefined;
    }
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("rd-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => revealObserver.observe(el));
    return () => revealObserver.disconnect();
  }, deps);
}
