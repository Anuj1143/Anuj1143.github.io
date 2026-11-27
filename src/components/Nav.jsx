import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, ease, MQ } from "../lib/gsap";
import { lockScroll, scrollToTarget } from "../lib/scroll";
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
    lockScroll(false);
    scrollToTarget(`#${id}`);
    history.replaceState(null, "", `#${id}`);
  };

  // Nav colour follows the section under it. An IntersectionObserver watches a
  // 1px band at the nav's centre line, so there is no per-frame work on scroll.
  useEffect(() => {
    const header = root.current;
    const targets = document.querySelectorAll("main [data-theme], footer[data-theme]");
    const active = new Set();
    let io;

    const apply = () => {
      // the most specific themed element under the band wins (a card over its section)
      const list = [...active];
      const pick = list.find((el) => !list.some((o) => o !== el && el.contains(o)));
      header.dataset.theme = pick?.dataset.theme || "light";
    };
    const observe = () => {
      io?.disconnect();
      active.clear();
      const y = Math.round(header.offsetHeight / 2);
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? active.add(e.target) : active.delete(e.target)));
          apply();
        },
        { rootMargin: `-${y}px 0px -${Math.max(0, window.innerHeight - y - 1)}px 0px` }
      );
      targets.forEach((t) => io.observe(t));
    };

    // Past the hero, the bar gets a solid translucent backdrop (no blur: blur is costly on scroll).
    let scrolled = false;
    const onScroll = () => {
      const next = window.scrollY > window.innerHeight * 0.6;
      if (next !== scrolled) header.classList.toggle("is-scrolled", (scrolled = next));
    };

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(observe, 150);
    };

    observe();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io?.disconnect();
      clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Intro + hide-on-scroll-down / show-on-scroll-up.
  useGSAP(
    () => {
      if (!booted) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".nav__inner > *", { yPercent: -140, duration: 1, stagger: 0.06, ease: ease.out, delay: 0.25 });
        const hide = gsap.to(root.current, { yPercent: -110, duration: 0.4, ease: "power3.inOut", paused: true });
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

  // Mobile menu: curtain + staggered links, page scroll locked while open.
  // (Rendered as a sibling of <header>: the header is transformed when it hides,
  // and a transformed parent would trap a position:fixed overlay.)
  useGSAP(
    () => {
      lockScroll(open);
      if (!open || !menu.current) return;
      gsap.set(root.current, { yPercent: 0 });
      gsap.fromTo(menu.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: ease.inOut });
      gsap.fromTo(menu.current.querySelectorAll(".mnav__link"), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.05, delay: 0.2, ease: ease.out });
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
        <div className="mnav" id="mobile-menu" ref={menu}>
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
