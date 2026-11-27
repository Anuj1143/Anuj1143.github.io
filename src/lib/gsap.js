/* ────────────────────────────────────────────────────────────────────────────
   GSAP setup + the site's MOTION TOKENS.
   Every animation imports from here, so the whole site's "feel" can be tuned
   in one place (all GSAP plugins are free since v3.13).
   ──────────────────────────────────────────────────────────────────────────── */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, ScrambleTextPlugin, TextPlugin, useGSAP);

/* Eases: one signature "out" for entrances, one "inOut" for curtains/wipes. */
CustomEase.create("am-out", "0.16, 1, 0.3, 1"); // expo-like, fast start / long settle
CustomEase.create("am-inOut", "0.76, 0, 0.24, 1"); // weighty curtain

export const ease = {
  out: "am-out",
  inOut: "am-inOut",
  soft: "power2.out",
};

/* Durations (s) and staggers: rhythm is what makes motion feel designed. */
export const dur = { xs: 0.35, s: 0.6, m: 0.9, l: 1.2, xl: 1.6 };
export const stagger = { chars: 0.035, words: 0.04, lines: 0.09, items: 0.08 };

gsap.defaults({ ease: ease.out, duration: dur.m });

// Don't recalculate every trigger when a phone's address bar shows/hides (avoids scroll jank).
ScrollTrigger.config({ ignoreMobileResize: true });

/* Media queries used with gsap.matchMedia(): motion is opt-in, never forced. */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 900px)",
  fine: "(pointer: fine)",
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
