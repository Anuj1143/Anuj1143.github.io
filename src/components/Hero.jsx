import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, ease, MQ } from "../lib/gsap";
import { scrollToTarget } from "../lib/smoothScroll";
import { profile } from "../data/profile";
import { LocalTime, Magnetic } from "./ui";
import "./Hero.css";

export default function Hero({ booted }) {
  const root = useRef(null);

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

        const tl = gsap.timeline({ delay: 0.1 });
        tl.from(name.chars, {
          yPercent: 118,
          rotate: 7,
          transformOrigin: "0% 100%",
          duration: 1.5,
          stagger: 0.055,
          ease: ease.out,
        })
          .from(q(".hero__gridline"), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.8, stagger: 0.06, ease: ease.inOut }, 0)
          .from(intro.lines, { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.55)
          .from(q(".hero__meta > *, .hero__caption"), { y: 18, autoAlpha: 0, duration: 1, stagger: 0.07 }, 0.6)
          .from(q(".hero__ctas .magnetic"), { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.8)
          .from(q(".badge"), { scale: 0, rotate: -160, duration: 1.6, ease: "back.out(1.3)" }, 0.7)
          // let chars grow past the line box once they've landed (for the hover effect)
          .add(() => gsap.set(name.masks, { overflow: "visible" }));

        // ── 2. Scroll-out: the two lines drift apart, content sinks + fades ──
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
          .to(q(".hero__word--1"), { xPercent: -9, ease: "none" }, 0)
          .to(q(".hero__word--2"), { xPercent: 9, ease: "none" }, 0)
          .to(q(".hero__inner"), { yPercent: 22, ease: "none" }, 0)
          .to(q(".hero__bottom, .hero__meta"), { autoAlpha: 0, ease: "none" }, 0);

        // ── 3. Rotating badge: constant spin, kicks with scroll velocity ────
        const spin = gsap.to(q(".badge__ring"), { rotate: 360, duration: 14, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 250);
            gsap.to(spin, { timeScale: 1 + v, duration: 0.2, overwrite: true });
            gsap.to(spin, { timeScale: 1, duration: 1.2, delay: 0.2 });
          },
        });

        // ── 4. Living type: letters thin out near the cursor (variable wght axis)
        if (fine) {
          const chars = name.chars;
          gsap.set(chars, { "--wght": 800 }); // seed the CSS var before quickTo reads it
          const setters = chars.map((c) => gsap.quickTo(c, "--wght", { duration: 0.7, ease: "power3.out" }));
          let centers = [];
          const measure = () => {
            centers = chars.map((c) => {
              const r = c.getBoundingClientRect();
              return [r.left + r.width / 2, r.top + r.height / 2];
            });
          };
          const RADIUS = Math.max(window.innerWidth * 0.2, 260);
          const onMove = (e) => {
            if (!centers.length) measure();
            centers.forEach(([x, y], i) => {
              const d = Math.hypot(e.clientX - x, e.clientY - y);
              const t = Math.max(0, 1 - d / RADIUS);
              setters[i](800 - 560 * t * t);
            });
          };
          const reset = () => {
            centers = [];
            setters.forEach((s) => s(800));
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
              <svg className="badge__ring" viewBox="0 0 200 200">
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
