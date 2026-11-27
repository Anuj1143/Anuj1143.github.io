/* Illustrative UI mock-ups for the project cards, built in HTML/CSS so they stay
   crisp and animatable. They depict each project's real features and endpoints;
   they are not screenshots. Each one plays once when its card scrolls into view. */
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "../lib/gsap";

function Window({ url, children, className = "" }) {
  return (
    <div className={`mock ${className}`}>
      <div className="mock__bar">
        <span className="mock__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="mock__url">{url}</span>
      </div>
      <div className="mock__body">{children}</div>
    </div>
  );
}

/** Builds a paused timeline (motion users only) and plays it once on enter. */
function useVisualTimeline(ref, build) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(ref);
        const tl = gsap.timeline({ paused: true });
        const cleanup = build(tl, q);
        ScrollTrigger.create({ trigger: ref.current, start: "top 70%", once: true, onEnter: () => tl.play() });
        return cleanup;
      });
    },
    { scope: ref }
  );
}

/* 01 — Auth App: OAuth buttons, OTP entry, then the JWT that comes back. */
export function AuthVisual() {
  const ref = useRef(null);
  useVisualTimeline(ref, (tl, q) => {
    // The token "decodes" segment by segment once the OTP is verified.
    const segs = q(".jwt__seg");
    const original = segs.map((s) => s.textContent);
    segs.forEach((s) => (s.textContent = ""));
    tl.from(q(".authcard"), { y: 30, autoAlpha: 0, duration: 0.9 })
      .from(q(".otp__digit"), { yPercent: 120, autoAlpha: 0, duration: 0.35, stagger: 0.14, ease: "back.out(2)" }, "-=0.3")
      .from(q(".authcard__ok"), { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" });
    segs.forEach((s, i) =>
      tl.to(s, { duration: 0.7, ease: "none", scrambleText: { text: original[i], chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", speed: 1.2 } }, i ? "-=0.35" : "+=0.05")
    );
    tl.from(q(".jwt__legend span"), { autoAlpha: 0, y: 6, duration: 0.4, stagger: 0.15 }, "-=0.4");
    return () => segs.forEach((s, i) => (s.textContent = original[i]));
  });
  return (
    <div ref={ref} className="visual">
      <Window url="localhost:5173/login">
        <div className="authcard">
          <p className="authcard__title">Welcome back</p>
          <div className="authcard__oauth">
            <span>
              <b>G</b> Continue with Google
            </span>
            <span>
              <b>GH</b> Continue with GitHub
            </span>
          </div>
          <p className="authcard__or">or sign in with a one-time code</p>
          <div className="otp">
            {[4, 8, 1, 9, 2, 7].map((d, i) => (
              <span className="otp__cell" key={i}>
                <span className="otp__digit">{d}</span>
              </span>
            ))}
          </div>
          <p className="authcard__meta">
            <span className="authcard__ok">✓ Verified</span>
            <span>attempt limit · expiry enforced</span>
          </p>
        </div>
        <div className="jwt">
          <p className="jwt__token">
            <span className="jwt__seg jwt__seg--h">eyJhbGciOiJIUzI1NiJ9</span>.
            <span className="jwt__seg jwt__seg--p">eyJzdWIiOiJhbnVqIiwicm9sZXMiOlsiQURNSU4iXSwidHlwIjoiYWNjZXNzIn0</span>.
            <span className="jwt__seg jwt__seg--s">Qm9vdC5zaWduZWQuSFMyNTY</span>
          </p>
          <p className="jwt__legend">
            <span>header · HS256</span>
            <span>payload · roles: ["ADMIN"]</span>
            <span>signature</span>
          </p>
        </div>
      </Window>
    </div>
  );
}

/* 02 — Foodies: storefront grid, cart badge ticking up, S3 upload toast. */
const DISHES = [
  { name: "Paneer Tikka", price: 249, a: "#f08a3c", b: "#f6c453", c: "#7a3b12" },
  { name: "Veg Biryani", price: 219, a: "#e0a743", b: "#8c5a2b", c: "#f3e2b3" },
  { name: "Margherita", price: 299, a: "#e5483b", b: "#f4efe6", c: "#4f8a3a" },
  { name: "Gulab Jamun", price: 129, a: "#7a2f19", b: "#c1693c", c: "#f2d6a2" },
];

export function FoodiesVisual() {
  const ref = useRef(null);
  useVisualTimeline(ref, (tl, q) => {
    const badge = q(".food__badge")[0];
    let count = 0;
    badge.textContent = "0";
    tl.from(q(".dish"), { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.1 }).from(
      q(".food__chips span"),
      { autoAlpha: 0, x: -10, duration: 0.4, stagger: 0.06 },
      0.1
    );
    [0, 1, 2].forEach((i) => {
      tl.to(q(".dish__add")[i], { scale: 1.18, duration: 0.15, yoyo: true, repeat: 1 }, ">-0.05")
        .add(() => (badge.textContent = String(++count)))
        .fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, "<");
    });
    tl.from(q(".food__toast"), { y: 30, autoAlpha: 0, duration: 0.6, ease: "back.out(1.6)" }, "+=0.1").from(
      q(".food__pay"),
      { autoAlpha: 0, y: 10, duration: 0.5 },
      "-=0.2"
    );
    return () => (badge.textContent = "3");
  });
  return (
    <div ref={ref} className="visual">
      <Window url="localhost:5173/explore" className="mock--light">
        <div className="food__top">
          <span className="food__search">Search dishes…</span>
          <span className="food__cart">
            Cart <b className="food__badge">3</b>
          </span>
        </div>
        <div className="food__chips">
          <span className="is-on">All</span>
          <span>Starters</span>
          <span>Mains</span>
          <span>Desserts</span>
        </div>
        <div className="food__grid">
          {DISHES.map((d) => (
            <div className="dish" key={d.name}>
              <span className="dish__plate" style={{ "--a": d.a, "--b": d.b, "--c": d.c }} />
              <p className="dish__name">{d.name}</p>
              <p className="dish__row">
                <span>₹{d.price}</span>
                <span className="dish__add">+ Add</span>
              </p>
            </div>
          ))}
        </div>
        <div className="food__toast">
          <span className="food__toast-ico">↑</span>
          <span>
            <b>paneer-tikka.jpg</b> stored in S3
          </span>
          <span className="food__ok">201</span>
        </div>
        <div className="food__pay">Checkout · Razorpay · ₹767</div>
      </Window>
    </div>
  );
}

/* 03 — Fitness Monolith: Swagger-style endpoint list + Docker run. */
const ENDPOINTS = [
  ["POST", "/api/auth/register"],
  ["POST", "/api/auth/login"],
  ["POST", "/api/activities"],
  ["GET", "/api/activities"],
  ["POST", "/api/recommendation/generate"],
  ["GET", "/api/recommendation/user/{userId}"],
  ["GET", "/api/recommendation/activity/{activityId}"],
];
const RUN = "docker run -p 8080:8080 fitness-monolith";

export function FitnessVisual() {
  const ref = useRef(null);
  useVisualTimeline(ref, (tl, q) => {
    const cmd = q(".term__cmd")[0];
    cmd.textContent = "";
    tl.from(q(".api__row"), { x: -24, autoAlpha: 0, duration: 0.5, stagger: 0.08 })
      .from(q(".term"), { autoAlpha: 0, y: 12, duration: 0.4 }, "-=0.1")
      .to(cmd, { duration: 1.5, text: { value: RUN }, ease: "none" })
      .from(q(".term__out"), { autoAlpha: 0, duration: 0.3, stagger: 0.3 }, "+=0.15");
    return () => (cmd.textContent = RUN);
  });
  return (
    <div ref={ref} className="visual">
      <Window url="localhost:8080/swagger-ui/index.html" className="mock--dark">
        <p className="api__title">
          fitness-monolith <span>OpenAPI 3 · JWT bearer</span>
        </p>
        <ul className="api__list">
          {ENDPOINTS.map(([m, p]) => (
            <li className="api__row" key={m + p}>
              <span className={`api__m api__m--${m.toLowerCase()}`}>{m}</span>
              <span className="api__p">{p}</span>
              {!p.includes("/auth/") && <span className="api__lock">JWT</span>}
            </li>
          ))}
        </ul>
        <div className="term">
          <p>
            <span className="term__prompt">$</span> <span className="term__cmd">{RUN}</span>
            <span className="term__caret" aria-hidden="true" />
          </p>
          <p className="term__out">Tomcat started on port 8080 (http)</p>
          <p className="term__out term__out--ok">Started FitnessMonolithApplication</p>
        </div>
      </Window>
    </div>
  );
}

export const VISUALS = { auth: AuthVisual, foodies: FoodiesVisual, fitness: FitnessVisual };
