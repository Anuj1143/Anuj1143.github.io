import { useRef } from "react";
import { gsap, useGSAP, MQ } from "../lib/gsap";
import { scrollToTarget } from "../lib/smoothScroll";
import { profile } from "../data/profile";
import { LocalTime } from "./ui";
import "./Footer.css";

export default function Footer() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // The giant wordmark rises out of the floor as the footer arrives.
        gsap.fromTo(
          ".footer__mark span",
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            stagger: 0.04,
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          }
        );
      });
    },
    { scope: root }
  );

  const year = new Date().getFullYear();

  return (
    <footer className="footer" data-theme="dark" ref={root}>
      <div className="footer__top">
        <div>
          <p className="footer__k">Local time</p>
          <p>
            <LocalTime tz={profile.timezone} /> {profile.tzLabel} · {profile.location}
          </p>
        </div>
        <div>
          <p className="footer__k">Elsewhere</p>
          <p className="footer__links">
            {profile.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            ))}
            <a href={profile.resume} download>
              Résumé ↓
            </a>
          </p>
        </div>
        <div>
          <p className="footer__k">Colophon</p>
          <p>Built with React, GSAP &amp; Lenis. Set in Bricolage Grotesque, Instrument Serif &amp; JetBrains Mono.</p>
        </div>
        <button className="footer__top-btn" type="button" onClick={() => scrollToTarget("#top")}>
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>

      <p className="footer__mark" aria-hidden="true">
        {[...profile.name.toUpperCase()].map((c, i) => (
          <span key={i}>{c === " " ? " " : c}</span>
        ))}
      </p>

      <p className="footer__copy">
        © {year} {profile.name}. Designed &amp; built in Lucknow.
      </p>
    </footer>
  );
}
