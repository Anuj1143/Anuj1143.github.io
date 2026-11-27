import { useRef } from "react";
import { usePlayWhenVisible } from "../lib/usePlayWhenVisible";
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

/* Two crossed "tape" bands. Pure CSS animation (runs on the compositor, zero JS
   per frame) that only plays while the bands are on screen. */
export default function Marquee() {
  const root = useRef(null);
  usePlayWhenVisible(root);

  return (
    <section className="marquee" ref={root} data-theme="light" aria-label="Technologies I work with">
      <div className="marquee__band marquee__band--ink">
        <div className="marquee__track marquee__track--reverse loop">
          <Track items={marquee.rowB} />
          <Track items={marquee.rowB} hidden />
        </div>
      </div>
      <div className="marquee__band marquee__band--accent">
        <div className="marquee__track loop">
          <Track items={marquee.rowA} />
          <Track items={marquee.rowA} hidden />
        </div>
      </div>
    </section>
  );
}
