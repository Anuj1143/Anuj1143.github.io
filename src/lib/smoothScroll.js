/* Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
   Lenis keeps native scrolling (position: sticky, find-in-page and anchors all
   still work); it only smooths the wheel. Disabled for reduced-motion users. */
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

let lenis = null;
let tick = null;

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function destroySmoothScroll() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
  tick = null;
}

export const getLenis = () => lenis;

/** Scroll to a selector / element / number, then move focus there for keyboard + screen-reader users. */
export function scrollToTarget(target, { focus = true, ...opts } = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  const done = () => {
    if (focus && el instanceof HTMLElement) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  };
  if (lenis) {
    lenis.start(); // e.g. the mobile menu had it stopped
    lenis.scrollTo(el ?? target, {
      duration: 1.6,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      force: true,
      onComplete: done,
      ...opts,
    });
  } else if (el) {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    done();
  } else if (typeof target === "number") {
    window.scrollTo({ top: target });
  }
}
