import { moreWork, profile } from "../data/profile";
import { SectionLabel } from "./ui";
import "./MoreWork.css";

export default function MoreWork() {
  return (
    <section className="more section" id="repos" data-theme="light" aria-labelledby="more-title">
      <div className="more__head">
        <div>
          <SectionLabel index="↳" method="GET" path="/repos?sort=updated" />
          <h2 className="section-title section-title--sm" id="more-title" data-split="lines">
            More on GitHub
          </h2>
        </div>
        <a className="more__all" href={profile.socials[0].href} target="_blank" rel="noreferrer" data-reveal>
          All repositories <span aria-hidden="true">↗</span>
        </a>
      </div>

      <ul className="more__list">
        {moreWork.map((r, i) => (
          <li key={r.name} data-reveal>
            <a className="more__row" href={r.href} target="_blank" rel="noreferrer">
              <span className="more__idx">{String(i + 1).padStart(2, "0")}</span>
              <span className="more__name">
                {r.name}
                {r.note && <em className="more__note">{r.note}</em>}
              </span>
              <span className="more__desc">{r.desc}</span>
              <span className="more__tags">{r.tags.join(" · ")}</span>
              <span className="more__year">{r.year}</span>
              <span className="more__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
