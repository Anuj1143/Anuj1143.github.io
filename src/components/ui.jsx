/* Small shared pieces: section label, magnetic wrapper, local clock, scroll progress. */
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "../lib/gsap";

/** "01  GET  /about": section labels styled as HTTP request lines. */
export function SectionLabel({ index, method, path }) {
  return (
    <p className="label">
      <span className="label__idx">{index}</span>
      <span className="label__method">{method}</span>
      <span className="label__path" data-scramble-text={path}>
        {path}
      </span>
    </p>
  );
}

/** Pulls its child toward the pointer, then springs back. */
export function Magnetic({ children, strength = 0.32, className = "" }) {
  const outer = useRef(null);
  const inner = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const el = outer.current;
        const xTo = gsap.quickTo(inner.current, "x", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
        const yTo = gsap.quickTo(inner.current, "y", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
        const move = (e) => {
          const r = el.getBoundingClientRect(); // outer never moves, so no feedback loop
          xTo((e.clientX - (r.left + r.width / 2)) * strength);
          yTo((e.clientY - (r.top + r.height / 2)) * strength);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: outer }
  );

  return (
    <span className={`magnetic ${className}`} ref={outer}>
      <span className="magnetic__inner" ref={inner}>
        {children}
      </span>
    </span>
  );
}

/** Live local time in a given IANA timezone. */
export function LocalTime({ tz = "Asia/Kolkata", seconds = false }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const text = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: seconds ? "2-digit" : undefined,
    hour12: false,
    timeZone: tz,
  }).format(now);
  return (
    <time dateTime={now.toISOString()} className="tabular">
      {text}
    </time>
  );
}

/** Thin progress bar for the whole page. */
export function ScrollProgressBar() {
  const bar = useRef(null);
  useGSAP(() => {
    gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } }
    );
  });
  return (
    <div className="progress" aria-hidden="true">
      <span ref={bar} />
    </div>
  );
}

/** Mono "chip" list used across cards. */
export function Chips({ items, className = "" }) {
  return (
    <ul className={`chips ${className}`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}
