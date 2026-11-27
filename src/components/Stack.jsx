import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "../lib/gsap";
import { stack } from "../data/profile";
import { SectionLabel, Chips } from "./ui";
import "./Stack.css";

function DsaBars() {
  const { dsa } = stack;
  const max = dsa.top[0][1];
  return (
    <div className="dsa">
      <p className="dsa__sum">
        <b>{dsa.total}</b> LeetCode problems · <b>{dsa.topics}</b> topics · Java
      </p>
      <ul className="dsa__bars">
        {dsa.top.map(([topic, n]) => (
          <li key={topic}>
            <span className="dsa__topic">{topic}</span>
            <span className="dsa__track">
              <span className="dsa__fill" style={{ "--w": n / max }} />
            </span>
            <span className="dsa__n">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Bento grid on dark. Cards rise in with a stagger, bars grow, and a soft
   spotlight follows the pointer across all cards at once. */
export default function Stack() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const cards = q(".bento__card");
        gsap.set(cards, { autoAlpha: 0, y: 70, scale: 0.94 });
        ScrollTrigger.batch(cards, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, stagger: 0.09, overwrite: true }),
        });
        gsap.from(q(".dsa__fill"), {
          scaleX: 0,
          duration: 1.4,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: q(".dsa")[0], start: "top 85%", once: true },
        });
      });

      mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
        // Only the card under the pointer is updated: one rect read per move.
        const cards = q(".bento__card");
        const onMove = (e) => {
          const c = e.currentTarget;
          const r = c.getBoundingClientRect();
          c.style.setProperty("--mx", `${e.clientX - r.left}px`);
          c.style.setProperty("--my", `${e.clientY - r.top}px`);
        };
        cards.forEach((c) => c.addEventListener("pointermove", onMove));
        return () => cards.forEach((c) => c.removeEventListener("pointermove", onMove));
      });
    },
    { scope: root }
  );

  return (
    <section className="stack sheet section" id="stack" data-theme="dark" ref={root} aria-labelledby="stack-title">
      <div className="stack__head">
        <SectionLabel index="04" method="GET" path="/stack" />
        <h2 className="section-title" id="stack-title" data-split="lines">
          The <em>toolkit</em>
        </h2>
      </div>

      <div className="bento">
        {stack.cards.map((c) => (
          <article className={`bento__card bento__card--${c.size} bento__card--${c.id}`} key={c.id}>
            <header className="bento__top">
              <h3 className="bento__title">{c.title}</h3>
              <span className="bento__lead">{c.lead}</span>
              {c.note && <p className="bento__note">{c.note}</p>}
            </header>
            {c.id === "dsa" ? <DsaBars /> : <Chips items={c.items} className="bento__chips" />}
          </article>
        ))}
        <article className="bento__card bento__card--full">
          <header className="bento__top">
            <h3 className="bento__title">How I build</h3>
          </header>
          <ul className="practices">
            {stack.practices.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
