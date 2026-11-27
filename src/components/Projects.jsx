import { useRef } from "react";
import { gsap, useGSAP, MQ } from "../lib/gsap";
import { projects } from "../data/profile";
import { SectionLabel, Chips } from "./ui";
import { VISUALS } from "./ProjectVisuals";
import "./Projects.css";

/* Sticky stacking cards: each card pins under the nav while the next one slides
   over it; the covered card scales back and dims, like a deck. */
export default function Projects() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const cards = gsap.utils.selector(root)(".pcard");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(card.querySelector(".pcard__inner"), { scale: 0.92, ease: "none" }, 0)
            .to(card.querySelector(".pcard__shade"), { opacity: 0.55, ease: "none" }, 0);
        });
      });
      mm.add(`(max-width: 899px) and ${MQ.motion}`, () => {
        gsap.utils.selector(root)(".pcard__inner").forEach((c) =>
          gsap.from(c, { y: 60, autoAlpha: 0, duration: 1.1, scrollTrigger: { trigger: c, start: "top 88%", once: true } })
        );
      });
    },
    { scope: root }
  );

  return (
    <section className="work section" id="work" data-theme="light" ref={root} aria-labelledby="work-title">
      <div className="work__head">
        <SectionLabel index="03" method="GET" path="/projects" />
        <h2 className="section-title" id="work-title" data-split="lines">
          Selected work <sup>({String(projects.length).padStart(2, "0")})</sup>
        </h2>
        <p className="work__lede" data-reveal>
          Three systems I designed and built end to end: security, data model, API and UI.
        </p>
      </div>

      <div className="work__list">
        {projects.map((p, i) => {
          const Visual = VISUALS[p.visual];
          return (
            <article className={`pcard pcard--${p.theme}`} key={p.id} style={{ "--i": i }} data-theme={p.theme === "ink" ? "dark" : p.theme === "accent" ? "accent" : "light"}>
              <div className="pcard__inner">
                <div className="pcard__content">
                  <p className="pcard__meta">
                    <span className="pcard__idx">{p.index}</span>
                    <span>{p.kind}</span>
                    <span>{p.year}</span>
                  </p>
                  <h3 className="pcard__name">{p.name}</h3>
                  <p className="pcard__summary">{p.summary}</p>
                  <ul className="pcard__highlights">
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <Chips items={p.stack} className="pcard__chips" />
                  <div className="pcard__links">
                    {p.links.map((l) => (
                      <a key={l.href} className="pcard__link" href={l.href} target="_blank" rel="noreferrer">
                        {l.label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
                <a
                  className="pcard__visual"
                  href={p.links[0].href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="view"
                  data-cursor-label="Code ↗"
                  aria-label={`${p.name} source code on GitHub`}
                >
                  <Visual />
                </a>
                <span className="pcard__shade" aria-hidden="true" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
