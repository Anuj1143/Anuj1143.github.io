import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, ease, MQ } from "../lib/gsap";
import { getLenis, scrollToTarget } from "../lib/smoothScroll";
import { nav, profile } from "../data/profile";
import { Magnetic } from "./ui";
import "./Nav.css";

export default function Nav({ booted }) {
  const root = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);

  // In-page links: smooth scroll + move focus to the section.
  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(`#${id}`);
    history.replaceState(null, "", `#${id}`);
  };

  // Nav colour follows whatever section is underneath it (works with pins + sticky cards).
  useEffect(() => {
    const header = root.current;
    let raf = 0;
    let current = "";
    const sample = () => {
      raf = 0;
      const y = Math.min(header.offsetHeight / 2, 40);
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, y)
        .find((el) => !header.contains(el) && !el.closest(".cursor, .pre"));
      const theme = hit?.closest("[data-theme]")?.dataset.theme || "light";
      if (theme !== current) header.dataset.theme = current = theme;
      // Past the hero, give the bar a frosted backdrop so it stays legible over content.
      header.classList.toggle("is-scrolled", window.scrollY > window.innerHeight * 0.6);
    };
    const queue = () => (raf ||= requestAnimationFrame(sample));
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Intro + hide-on-scroll-down / show-on-scroll-up.
  useGSAP(
    () => {
      if (!booted) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".nav__inner > *", { yPercent: -140, duration: 1.1, stagger: 0.07, ease: ease.out, delay: 0.35 });
        const hide = gsap.to(root.current, { yPercent: -110, duration: 0.45, ease: "power3.inOut", paused: true });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            if (self.scroll() < 120 || self.direction === -1) hide.reverse();
            else hide.play();
          },
        });
      });
    },
    { scope: root, dependencies: [booted] }
  );

  // Mobile menu: curtain + staggered links, scroll locked while open.
  // (Rendered as a sibling of <header>: the header gets transformed when it
  // hides, and a transformed parent would trap a position:fixed overlay.)
  useGSAP(
    () => {
      const lenis = getLenis();
      if (!open || !menu.current) {
        if (booted) lenis?.start();
        return;
      }
      lenis?.stop();
      gsap.set(root.current, { yPercent: 0 });
      gsap.fromTo(menu.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: ease.inOut });
      gsap.fromTo(menu.current.querySelectorAll(".mnav__link"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, delay: 0.25, ease: ease.out });
    },
    { dependencies: [open] }
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header className={`nav ${open ? "is-open" : ""}`} ref={root} data-theme="light">
      <div className="nav__inner">
        <a className="nav__brand" href="#top" onClick={(e) => go(e, "top")} aria-label={`${profile.name}, back to top`}>
          <span className="nav__mono">{profile.initials}</span>
          <span className="nav__name">
            {profile.name}
            <span className="nav__role">{profile.role}</span>
          </span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          <ul>
            {nav.map((l, i) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={(e) => go(e, l.id)}>
                  <span className="nav__idx">0{i + 1}</span>
                  <span className="roll">
                    <span>{l.label}</span>
                    <span aria-hidden="true">{l.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Magnetic className="nav__cta-wrap" strength={0.25}>
          <a className="nav__cta" href={profile.resume} download>
            Résumé <span aria-hidden="true">↓</span>
          </a>
        </Magnetic>

        <button className="nav__menu" type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          <span>{open ? "Close" : "Menu"}</span>
          <span className="nav__burger" aria-hidden="true" />
        </button>
      </div>
    </header>

      {open && (
        <div className="mnav" id="mobile-menu" ref={menu} data-theme="dark">
          <ul>
            {nav.map((l, i) => (
              <li key={l.id}>
                <a className="mnav__item" href={`#${l.id}`} onClick={(e) => go(e, l.id)}>
                  <span className="mnav__link">
                    <span className="nav__idx">0{i + 1}</span>
                    {l.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mnav__foot">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={profile.resume} download>
              Résumé ↓
            </a>
          </div>
        </div>
      )}
    </>
  );
}
