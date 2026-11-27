import { useRef } from "react";
import { gsap, SplitText, useGSAP, ease, MQ } from "../lib/gsap";
import { scrollToTarget } from "../lib/scroll";
import { usePlayWhenVisible } from "../lib/usePlayWhenVisible";
import { profile } from "../data/profile";
import { LocalTime, Magnetic } from "./ui";
import "./Hero.css";

export default function Hero({ booted }) {
  const root = useRef(null);
  usePlayWhenVisible(root); // the badge's CSS spin pauses once the hero is off screen

  useGSAP(
    () => {
      if (!booted) return;
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, fine: "(pointer: fine)" }, (ctx) => {
        const { motion, fine } = ctx.conditions;
        if (!motion) return; // reduced motion: static hero, fully visible
        const q = gsap.utils.selector(root);

        // ── 1. Intro: name rises char by char out of line masks ─────────────
        const name = SplitText.create(q(".hero__word"), {
          type: "lines,chars",
          mask: "lines",
          charsClass: "hero__char",
          aria: "none", // the <h1> carries the accessible name
        });
        const intro = SplitText.create(q(".hero__intro"), { type: "lines", mask: "lines" });

        gsap
          .timeline({ delay: 0.05 })
          .from(name.chars, { yPercent: 118, rotate: 7, transformOrigin: "0% 100%", duration: 1.3, stagger: 0.05, ease: ease.out })
          .from(q(".hero__gridline"), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.5, stagger: 0.05, ease: ease.inOut }, 0)
          .from(intro.lines, { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.45)
          .from(q(".hero__meta > *, .hero__caption"), { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 0.5)
          .from(q(".hero__ctas .magnetic"), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.65)
          .from(q(".badge"), { scale: 0, rotate: -160, duration: 1.4, ease: "back.out(1.3)" }, 0.6)
          // let chars rise past the line box once they've landed (for the hover lift)
          .add(() => gsap.set(name.masks, { overflow: "visible" }));

        // ── 2. Scroll-out: the two lines drift apart, content sinks + fades ──
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
          .to(q(".hero__word--1"), { xPercent: -9, ease: "none" }, 0)
          .to(q(".hero__word--2"), { xPercent: 9, ease: "none" }, 0)
          .to(q(".hero__inner"), { yPercent: 22, ease: "none" }, 0)
          .to(q(".hero__bottom, .hero__meta"), { autoAlpha: 0, ease: "none" }, 0);

        // ── 3. Hover lift: letters near the cursor rise a little ──────────────
        // Transform-only (GPU), so it never re-lays-out the huge type.
        if (fine) {
          const chars = name.chars;
          const lift = chars.map((c) => gsap.quickTo(c, "yPercent", { duration: 0.6, ease: "power3.out" }));
          let centers = [];
          const measure = () => {
            centers = chars.map((c) => {
              const r = c.getBoundingClientRect();
              return [r.left + r.width / 2, r.top + r.height / 2];
            });
          };
          const RADIUS = Math.max(window.innerWidth * 0.16, 220);
          const onMove = (e) => {
            if (!centers.length) measure();
            centers.forEach(([x, y], i) => {
              const t = Math.max(0, 1 - Math.hypot(e.clientX - x, e.clientY - y) / RADIUS);
              lift[i](-14 * t * t);
            });
          };
          const reset = () => {
            centers = [];
            lift.forEach((l) => l(0));
          };
          const el = root.current;
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", reset);
          window.addEventListener("scroll", reset, { passive: true });
          window.addEventListener("resize", reset);
          return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", reset);
            window.removeEventListener("scroll", reset);
            window.removeEventListener("resize", reset);
          };
        }
      });
    },
    { scope: root, dependencies: [booted] }
  );

  const toWork = (e) => {
    e.preventDefault();
    scrollToTarget("#work");
  };

  return (
    <section className="hero" id="top" data-theme="light" ref={root}>
      <div className="hero__grid" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="hero__gridline" />
        ))}
      </div>

      <div className="hero__inner">
        <div className="hero__meta">
          <p className="hero__status">
            <span className="pulse" aria-hidden="true" />
            {profile.availability}
          </p>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__clock">
            {profile.location} · <LocalTime tz={profile.timezone} seconds /> {profile.tzLabel}
          </p>
        </div>

        <h1 className="hero__name" aria-label={`${profile.name}, ${profile.role}`}>
          <span className="hero__word hero__word--1" aria-hidden="true">
            {profile.first}
          </span>
          <span className="hero__aside" aria-hidden="true">
            <span className="hero__caption">
              {profile.heroCaption[0]}
              <br />
              {profile.heroCaption[1]}
            </span>
            <a
              className="badge"
              href="#about"
              tabIndex={-1}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#about");
              }}
            >
              <svg className="badge__ring loop" viewBox="0 0 200 200">
                <defs>
                  <path id="badge-path" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
                </defs>
                <text>
                  <textPath href="#badge-path" textLength="472">
                    Scroll to explore ✳ Spring Boot × React ✳
                  </textPath>
                </text>
              </svg>
              <span className="badge__arrow">↓</span>
            </a>
          </span>
          <span className="hero__word hero__word--2" aria-hidden="true">
            {profile.last}
          </span>
        </h1>

        <div className="hero__bottom">
          <p className="hero__intro">{profile.intro}</p>
          <div className="hero__ctas">
            <Magnetic>
              <a className="btn btn--solid" href="#work" onClick={toWork}>
                Selected work <span aria-hidden="true">↓</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn btn--line" href={profile.socials[0].href} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
