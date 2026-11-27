import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import "./Cursor.css";

/* Dot + lagging ring. Grows over links; shows a label over [data-cursor="view"].
   Fine pointers only, and off for reduced motion: touch users keep the OS default. */
export default function Cursor() {
  const root = useRef(null);
  const ring = useRef(null);
  const dot = useRef(null);
  const label = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const html = document.documentElement;
      html.classList.add("has-cursor");
      const el = root.current;
      const ringX = gsap.quickTo(ring.current, "x", { duration: 0.55, ease: "power3" });
      const ringY = gsap.quickTo(ring.current, "y", { duration: 0.55, ease: "power3" });
      const dotX = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3" });
      const dotY = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3" });
      let state = "";

      const setState = (next, text = "") => {
        if (next === state && label.current.textContent === text) return;
        state = next;
        el.dataset.state = next;
        label.current.textContent = text;
      };

      const onMove = (e) => {
        el.classList.add("is-visible");
        ringX(e.clientX);
        ringY(e.clientY);
        dotX(e.clientX);
        dotY(e.clientY);
      };
      const onOver = (e) => {
        const t = e.target.closest?.("[data-cursor], a, button, [role='button'], input, textarea");
        if (!t) return setState("");
        if (t.matches("input, textarea")) return setState("text");
        if (t.dataset.cursor === "view") return setState("view", t.dataset.cursorLabel || "View");
        setState("link");
      };
      const onLeaveWindow = () => el.classList.remove("is-visible");
      const onDown = () => el.classList.add("is-down");
      const onUp = () => el.classList.remove("is-down");

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver);
      document.documentElement.addEventListener("pointerleave", onLeaveWindow);
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      return () => {
        html.classList.remove("has-cursor");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
      };
    });
  });

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <div className="cursor__ring" ref={ring}>
        <div className="cursor__ring-shape">
          <span className="cursor__label" ref={label} />
        </div>
      </div>
      <div className="cursor__dot" ref={dot} />
    </div>
  );
}
