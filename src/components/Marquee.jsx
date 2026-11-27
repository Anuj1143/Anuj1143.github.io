import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "../lib/gsap";
import { marquee } from "../data/profile";
import "./Marquee.css";

function Track({ items, hidden }) {
  return (
    <ul className="marquee__group" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t}>
          {t}
          <span className="marquee__star" aria-hidden="true">
            ✳
          </span>
        </li>
      ))}
    </ul>
  );
}

/* Two crossed "tape" bands. They drift constantly, speed up and skew with scroll
   velocity, and flip direction when you scroll back up. Driven by gsap.ticker
   only while visible. */
export default function Marquee() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const wrap = gsap.utils.wrap(-50, 0); // each track holds two copies → -50% loops seamlessly
        const BASE = 2.2; // % of track width per second
        const rows = q(".marquee__track").map((el, i) => ({
          x: i % 2 ? -50 : 0,
          dir: i % 2 ? 1 : -1,
          setX: gsap.quickSetter(el, "xPercent"),
        }));
        const skewSet = gsap.quickSetter(q(".marquee__track"), "skewX", "deg");
        const skew = { v: 0 };
        let boost = 0;
        let scrollDir = 1;

        const tick = (_t, deltaMs) => {
          const dt = Math.min(deltaMs, 50) / 1000;
          rows.forEach((r) => {
            r.x = wrap(r.x + r.dir * scrollDir * (BASE + boost) * dt);
            r.setX(r.x);
          });
          boost *= 0.94;
        };

        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          onUpdate: (self) => {
            const v = self.getVelocity();
            scrollDir = self.direction;
            boost = Math.min(Math.abs(v) / 180, 14);
            const s = gsap.utils.clamp(-10, 10, v / -260);
            if (Math.abs(s) > Math.abs(skew.v)) {
              skew.v = s;
              gsap.to(skew, { v: 0, duration: 0.9, ease: "power3", overwrite: true, onUpdate: () => skewSet(skew.v) });
            }
          },
        });
        return () => gsap.ticker.remove(tick);
      });
    },
    { scope: root }
  );

  return (
    <section className="marquee" ref={root} data-theme="light" aria-label="Technologies I work with">
      <div className="marquee__band marquee__band--ink">
        <div className="marquee__track">
          <Track items={marquee.rowB} />
          <Track items={marquee.rowB} hidden />
        </div>
      </div>
      <div className="marquee__band marquee__band--accent">
        <div className="marquee__track">
          <Track items={marquee.rowA} />
          <Track items={marquee.rowA} hidden />
        </div>
      </div>
    </section>
  );
}
