import { useRef } from "react";
import { gsap, useGSAP, MQ } from "../lib/gsap";
import { experience, certifications } from "../data/profile";
import { SectionLabel } from "./ui";
import "./Experience.css";

/* Timeline whose spine draws itself as you scroll; each dot pops as the
   line reaches it. */
export default function Experience() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const list = q(".xp__list")[0];
        gsap.fromTo(
          q(".xp__line-fill"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 60%", scrub: true } }
        );
        q(".xp__item").forEach((item) => {
          gsap
            .timeline({ scrollTrigger: { trigger: item, start: "top 70%", once: true } })
            .from(item.querySelector(".xp__dot"), { scale: 0, duration: 0.6, ease: "back.out(3)" })
            .from(item.querySelectorAll(".xp__when, .xp__content > *"), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.05);
        });
      });
    },
    { scope: root }
  );

  return (
    <section className="xp section" id="experience" data-theme="light" ref={root} aria-labelledby="xp-title">
      <SectionLabel index="—" method="GET" path="/experience" />
      <h2 className="section-title" id="xp-title" data-split="lines">
        Experience <em>&amp;</em> education
      </h2>

      <div className="xp__grid">
        <ol className="xp__list">
          <li className="xp__line" aria-hidden="true">
            <span className="xp__line-fill" />
          </li>
          {experience.map((e) => (
            <li className="xp__item" key={e.title}>
              <span className="xp__dot" aria-hidden="true" />
              <p className="xp__when">{e.when}</p>
              <div className="xp__content">
                <h3 className="xp__title">{e.title}</h3>
                <p className="xp__org">{e.org}</p>
                <p className="xp__body">{e.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="xp__certs" aria-labelledby="certs-title">
          <h3 className="xp__certs-title" id="certs-title">
            Certifications
          </h3>
          <ul>
            {certifications.map((c) => (
              <li key={c.name} data-reveal>
                <span className="xp__cert-name">{c.name}</span>
                <span className="xp__cert-by">{c.by}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
