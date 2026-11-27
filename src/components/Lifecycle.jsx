import { useRef } from "react";
import { gsap, useGSAP, MQ } from "../lib/gsap";
import { highlight } from "../lib/highlight";
import { lifecycle } from "../data/profile";
import { SectionLabel } from "./ui";
import "./Lifecycle.css";

const LAYERS = lifecycle.steps.slice(0, -1); // the last step is the response
const pad = (n) => String(n).padStart(2, "0");

/* The signature section. Desktop: the section pins and one login request
   (POST /api/v1/auth/login) travels down six layers of the real Auth App, then
   the 200 response climbs back up, all scrubbed to scroll.
   Mobile / reduced motion: the same content as a readable vertical list. */
export default function Lifecycle() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const el = root.current;
        el.classList.add("lc--pinned");
        const q = gsap.utils.selector(el);
        const layers = q(".lc__layer");
        const panels = q(".lc__panel");
        const req = q(".lc__packet--req")[0];
        const res = q(".lc__packet--res")[0];
        const count = q(".lc__count")[0];
        const N = layers.length;
        const center = (i) => layers[i].offsetTop + layers[i].offsetHeight / 2;

        gsap.set(panels, { autoAlpha: 0, y: 40 });
        gsap.set(panels[0], { autoAlpha: 1, y: 0 });
        gsap.set([...layers, ...q(".lc__rail-foot")], { "--on": 0 });
        gsap.set(layers[0], { "--on": 1 });

        // Each step = 0.5 travel + 0.5 hold, so every panel gets a readable pause.
        const LEAD = 0.4; // linger on step 01 before the packet leaves
        const MOVE = 0.5;

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          // Runs as the (smoothed) scrub renders, so the counter never lags behind.
          onUpdate: () => {
            const step = gsap.utils.clamp(0, panels.length - 1, Math.floor(tl.time() - LEAD + 0.75));
            count.textContent = pad(step + 1);
          },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => "+=" + window.innerHeight * 5,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Request: down through the layers (fromTo so positions re-measure on resize)
        for (let i = 1; i < N; i++) {
          const at = LEAD + (i - 1);
          if (i === 1) tl.fromTo(req, { y: () => center(0) }, { y: () => center(1), duration: MOVE }, at);
          else tl.to(req, { y: () => center(i), duration: MOVE }, at);
          tl.to(layers[i - 1], { "--on": 0, duration: MOVE }, at)
            .to(layers[i], { "--on": 1, duration: MOVE }, at)
            .to(q(".lc__wire-fill"), { scaleY: i / (N - 1), duration: MOVE }, at)
            .to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.25, ease: "power2.in" }, at)
            .to(panels[i], { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at + 0.25);
        }

        // Response: hand-off at the database, then back up to the client
        const r = LEAD + (N - 1);
        tl.to(req, { autoAlpha: 0, scale: 0.5, duration: 0.2 }, r)
          .fromTo(res, { y: () => center(N - 1), autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.2 }, r)
          .to(res, { y: () => center(0), duration: 1.1 }, r + 0.15)
          .fromTo(q(".lc__wire-res"), { scaleY: 0 }, { scaleY: 1, duration: 1.1 }, r + 0.15)
          .to(layers[N - 1], { "--on": 0, duration: 0.4 }, r + 0.15)
          .to(layers[0], { "--on": 1, duration: 0.4 }, r + 0.95)
          .to(q(".lc__rail-foot"), { "--on": 1, duration: 0.4 }, r + 0.95)
          .to(panels[N - 1], { autoAlpha: 0, y: -40, duration: 0.25, ease: "power2.in" }, r)
          .to(panels[N], { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, r + 0.25)
          .to({}, { duration: 0.7 }); // hold on the final frame

        return () => el.classList.remove("lc--pinned");
      });

      // Small screens with motion: simple reveals for the stacked panels.
      mm.add(`(max-width: 899px) and ${MQ.motion}`, () => {
        gsap.utils.selector(root)(".lc__panel").forEach((p) =>
          gsap.from(p, { y: 40, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: p, start: "top 88%", once: true } })
        );
      });
    },
    { scope: root }
  );

  const { request, response, steps } = lifecycle;

  return (
    <section className="lc sheet" id="lifecycle" data-theme="dark" ref={root} aria-labelledby="lc-title">
      <header className="lc__head">
        <div>
          <SectionLabel index="02" method="TRACE" path="/request" />
          <h2 className="lc__title" id="lc-title">
            Anatomy of a <em>request</em>
          </h2>
        </div>
        <p className="lc__lede">
          Follow one login through my{" "}
          <a href={lifecycle.repo} target="_blank" rel="noreferrer">
            Auth App
          </a>
          . Every snippet is real code from the repo, trimmed for reading.
        </p>
      </header>

      <div className="lc__body">
        <div className="lc__rail" aria-hidden="true">
          <p className="lc__rail-head">
            <span className="lc__tag">Request</span>
            <span className="lc__method">{request.method}</span> {request.path}
          </p>
          <div className="lc__layers">
            <span className="lc__wire">
              <span className="lc__wire-fill" />
              <span className="lc__wire-res" />
            </span>
            {LAYERS.map((s, i) => (
              <div className="lc__layer" key={s.layer}>
                <span className="lc__layer-idx">{pad(i + 1)}</span>
                <span className="lc__layer-name">{s.layer}</span>
                <span className="lc__layer-tech">{s.tech}</span>
              </div>
            ))}
            <span className="lc__packet lc__packet--req">{request.method}</span>
            <span className="lc__packet lc__packet--res">{response.status}</span>
          </div>
          <p className="lc__rail-foot">
            <span className="lc__tag">Response</span>
            <span className="lc__status">{response.status}</span> {response.text}
          </p>
        </div>

        <div className="lc__panels">
          {steps.map((s, i) => (
            <article className="lc__panel" key={s.layer}>
              <p className="lc__kicker">
                <span>{pad(i + 1)}</span> {s.layer} <span className="lc__kicker-tech">— {s.tech}</span>
              </p>
              <h3 className="lc__panel-title">{s.title}</h3>
              <p className="lc__panel-body">{s.body}</p>
              <figure className="code">
                <figcaption className="code__file">
                  <span className="code__dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  {s.file}
                </figcaption>
                <pre>
                  <code>{highlight(s.code)}</code>
                </pre>
              </figure>
            </article>
          ))}
        </div>
      </div>

      <footer className="lc__progress" aria-hidden="true">
        <span>
          <span className="lc__count">01</span> / {pad(steps.length)}
        </span>
        <span className="lc__hint">Keep scrolling: the request is in flight</span>
      </footer>
    </section>
  );
}
