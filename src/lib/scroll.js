/* Native scrolling helpers. The site uses the browser's own scrolling (no
   smooth-scroll library): it's the lightest option and never adds input lag.
   GSAP ScrollTrigger's `scrub` smoothing still makes scroll-linked motion soft. */
import { prefersReducedMotion } from "./gsap";

/** Smooth-scroll to a selector or element, then move focus there for keyboard + screen-reader users. */
export function scrollToTarget(target, { focus = true, instant = false } = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  el.scrollIntoView({ behavior: instant || prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  if (focus) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}

/** Lock or unlock page scrolling (used by the mobile menu). */
export function lockScroll(locked) {
  document.documentElement.classList.toggle("is-locked", locked);
}
