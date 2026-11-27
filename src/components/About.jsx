import { useRef } from "react";
import { gsap, SplitText, useGSAP, ease, MQ } from "../lib/gsap";
import { usePlayWhenVisible } from "../lib/usePlayWhenVisible";
import { about, profile } from "../data/profile";
import { SectionLabel } from "./ui";
import Avatar from "./Avatar";
import "./About.css";

export default function About() {
  const root = useRef(null);
  usePlayWhenVisible(root); // avatar idle loops + ring spin run only while visible

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);

        // Statement: each word "lights up" as you scroll past it.
        const statement = q(".about__statement")[0];
        const split = SplitText.create(statement, { type: "words", wordsClass: "about__w" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: statement, start: "top 78%", end: "bottom 42%", scrub: true },
          }
        );

        // Avatar pops in once (transform + opacity only: cheap).
        gsap.from(q(".about__portrait .avatar"), {
          scale: 0.6,
          rotate: -12,
          autoAlpha: 0,
          duration: 1.3,
          ease: "back.out(1.5)",
          scrollTrigger: { trigger: q(".about__portrait")[0], start: "top 80%", once: true },
        });

        // Stats count up once.
        const nums = q(".stat__num");
        nums.forEach((el) => {
          const end = Number(el.dataset.value);
          const n = { v: 0 };
          el.textContent = "0";
          gsap.to(n, {
            v: end,
            duration: 1.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => (el.textContent = Math.round(n.v)),
          });
        });
        return () => nums.forEach((el) => (el.textContent = el.dataset.value));
      });
    },
    { scope: root }
  );

  return (
    <section className="about section" id="about" data-theme="light" ref={root}>
      <h2 className="sr-only">About</h2>
      <SectionLabel index="01" method="GET" path="/about" />

      <div className="about__grid">
        <figure className="about__portrait">
          <Avatar />
          <svg className="about__ring loop" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id="about-ring" d="M100,100 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
            </defs>
            <text>
              <textPath href="#about-ring" textLength="574">
                {profile.name} ✳ {profile.location} ✳ {profile.role} ✳
              </textPath>
            </text>
          </svg>
        </figure>

        <div className="about__copy">
          <p className="about__statement">
            {about.statement.map((s, i) => (typeof s === "string" ? <span key={i}>{s}</span> : <em key={i}>{s.em}</em>))}
          </p>
          <p className="about__details" data-reveal>
            {about.details}
          </p>
        </div>
      </div>

      <ul className="about__stats">
        {about.stats.map((s) => (
          <li className="stat" key={s.label} data-reveal>
            <span className="stat__num" data-value={s.value}>
              {s.value}
            </span>
            <span className="stat__label">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
