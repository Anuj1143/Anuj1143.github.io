import { useRef, useState } from "react";
import { gsap, SplitText, useGSAP, MQ } from "../lib/gsap";
import { profile } from "../data/profile";
import { highlight } from "../lib/highlight";
import { SectionLabel, Magnetic } from "./ui";
import "./Contact.css";

const SUBJECT = "Hello Anuj — let's talk about a role";

export default function Contact() {
  const root = useRef(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        // Kinetic finale: letters fly in from a scatter and assemble as you scroll.
        const split = SplitText.create(q(".contact__big"), { type: "chars", charsClass: "contact__char", aria: "auto" });
        gsap.from(split.chars, {
          x: () => gsap.utils.random(-260, 260),
          y: () => gsap.utils.random(-180, 220),
          rotate: () => gsap.utils.random(-90, 90),
          scale: () => gsap.utils.random(0.3, 1.6),
          autoAlpha: 0,
          ease: "power3.out",
          stagger: { each: 0.02, from: "random" },
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 25%", scrub: 1 },
        });
        gsap.from(q(".contact__serif"), {
          yPercent: 60,
          autoAlpha: 0,
          scrollTrigger: { trigger: root.current, start: "top 55%", end: "top 20%", scrub: 1 },
        });
      });
    },
    { scope: root }
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(SUBJECT)}`;
  const request = `POST /contact HTTP/1.1
Host: ${profile.host}
Content-Type: application/json

{
  "from": "you@company.com",
  "role": "Full-stack / Backend Developer",
  "message": "Let's talk."
}`;

  return (
    <section className="contact sheet section" id="contact" data-theme="accent" ref={root} aria-labelledby="contact-title">
      <SectionLabel index="05" method="POST" path="/contact" />
      <h2 className="contact__title" id="contact-title">
        <span className="contact__big">Let's build</span>
        <span className="contact__serif">
          something <em>secure.</em>
        </span>
      </h2>

      <div className="contact__grid">
        <div className="contact__primary">
          <p className="contact__kicker" data-reveal>
            Hiring for a full-stack or backend role, or have a project in mind? My inbox is open.
          </p>
          <a className="contact__email" href={mailto} data-reveal>
            {profile.email}
          </a>
          <div className="contact__actions" data-reveal>
            <Magnetic>
              <a className="btn btn--solid" href={mailto}>
                Email me <span aria-hidden="true">→</span>
              </a>
            </Magnetic>
            <Magnetic>
              <button className="btn btn--line" type="button" onClick={copy}>
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </Magnetic>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email address copied to clipboard" : ""}
            </span>
          </div>
          <ul className="contact__links" data-reveal>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  <span>{s.label}</span>
                  <span className="contact__handle">{s.handle} ↗</span>
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resume} download>
                <span>Résumé</span>
                <span className="contact__handle">PDF ↓</span>
              </a>
            </li>
            {profile.phone && (
              <li>
                <a href={profile.phone.href}>
                  <span>Phone</span>
                  <span className="contact__handle">{profile.phone.label}</span>
                </a>
              </li>
            )}
          </ul>
        </div>

        <figure className="contact__req" data-reveal>
          <figcaption className="contact__req-cap">request.http</figcaption>
          <pre>
            <code>{highlight(request)}</code>
          </pre>
          <a className="contact__send" href={mailto}>
            <span>Send request</span>
            <span className="contact__send-res">→ 201 Created</span>
          </a>
        </figure>
      </div>
    </section>
  );
}
