import { useMemo, useRef, useState } from "react";
import { gsap, useGSAP, ease, prefersReducedMotion } from "../lib/gsap";
import { bootLog, profile } from "../data/profile";
import "./Preloader.css";

const SEEN_KEY = "am:booted";

/* A Spring-Boot-style startup log + 000→100 counter, then a curtain wipe.
   Full sequence once per session; a quick count on repeat visits. */
export default function Preloader({ onReveal }) {
  const root = useRef(null);
  const [gone, setGone] = useState(false);

  const lines = useMemo(() => {
    const start = Date.now();
    return bootLog.map((msg, i) => {
      const t = new Date(start + i * 237 + (i * i * 31) % 97);
      const stamp = t.toLocaleTimeString("en-GB", { hour12: false }) + "." + String(t.getMilliseconds()).padStart(3, "0");
      return { stamp, msg, logger: i < 2 ? "o.a.p.PortfolioApplication" : i < 4 ? "o.s.s.web.DefaultSecurityFilterChain" : "o.s.b.w.embedded.tomcat" };
    });
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        onReveal();
        setGone(true);
        return;
      }
      const seen = sessionStorage.getItem(SEEN_KEY) === "1";
      const q = gsap.utils.selector(root);
      const counter = q(".pre__count")[0];
      const total = seen ? 0.45 : 1.4; // short: the intro should never feel like waiting
      const n = { v: 0 };

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.to(n, {
        v: 100,
        duration: total,
        ease: "power2.inOut",
        onUpdate: () => (counter.textContent = String(Math.round(n.v)).padStart(3, "0")),
      }, 0).fromTo(q(".pre__bar-fill"), { scaleX: 0 }, { scaleX: 1, duration: total, ease: "power2.inOut" }, 0);

      if (seen) gsap.set(q(".pre__log"), { autoAlpha: 0 });
      else tl.from(q(".pre__line"), { autoAlpha: 0, y: 10, duration: 0.3, stagger: total / (lines.length + 1) }, 0.1);

      // Don't lift the curtain until webfonts are in: SplitText needs real metrics.
      tl.addPause(">", () => document.fonts.ready.then(() => tl.play()));

      tl.addLabel("exit")
        .to(q(".pre__content"), { yPercent: -12, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "exit")
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: ease.inOut }, "exit+=0.15")
        .add(() => onReveal(), "exit+=0.3")
        .add(() => {
          sessionStorage.setItem(SEEN_KEY, "1");
          setGone(true);
        });
    },
    { scope: root }
  );

  if (gone) return null;

  return (
    <div className="pre" ref={root} role="status" aria-label="Loading portfolio">
      <div className="pre__content">
        <div className="pre__top">
          <span>{profile.initials} — portfolio.jar</span>
          <span>{profile.location}</span>
        </div>
        <ol className="pre__log" aria-hidden="true">
          {lines.map((l, i) => (
            <li className="pre__line" key={i}>
              <span className="pre__stamp">{l.stamp}</span>
              <span className="pre__lvl">INFO</span>
              <span className="pre__logger">{l.logger}</span>
              <span className="pre__msg">{l.msg}</span>
            </li>
          ))}
        </ol>
        <div className="pre__bottom">
          <p className="pre__label">
            Booting <em>{profile.name}</em>
          </p>
          <p className="pre__count" aria-hidden="true">
            000
          </p>
        </div>
        <div className="pre__bar" aria-hidden="true">
          <span className="pre__bar-fill" />
        </div>
      </div>
    </div>
  );
}
