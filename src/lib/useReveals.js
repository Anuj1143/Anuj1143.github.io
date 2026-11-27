/* ────────────────────────────────────────────────────────────────────────────
   Declarative scroll reveals. Components only add data attributes:

     data-split="lines"     masked line-by-line rise (headings, paragraphs)
     data-reveal            fade + rise, batched so neighbours stagger
     data-scramble-text="…" mono labels decode like a terminal
     data-parallax="0.15"   drift while scrolling (fraction of own height)

   It all runs inside gsap.matchMedia(), so reduced-motion users get static,
   fully visible content and nothing is ever hidden without JS.
   ──────────────────────────────────────────────────────────────────────────── */
import { gsap, ScrollTrigger, SplitText, useGSAP, MQ, ease, dur, stagger } from "./gsap";

export function useReveals(scope, ready) {
  useGSAP(
    () => {
      if (!ready || !scope.current) return;
      const root = scope.current;
      const all = (sel) => Array.from(root.querySelectorAll(sel));
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // 1 — Masked line reveals. autoSplit re-splits on resize / font swap,
        // and returning the tween lets SplitText carry its progress across.
        all("[data-split='lines']").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            linesClass: "split-line",
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: dur.l,
                stagger: stagger.lines,
                ease: ease.out,
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        });

        // 2 — Batched fade/rise for cards, rows, paragraphs.
        const items = all("[data-reveal]");
        gsap.set(items, { autoAlpha: 0, y: 48 });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: dur.l,
              stagger: stagger.items,
              ease: ease.out,
              overwrite: true,
            }),
        });

        // 3 — Terminal-style label decode.
        all("[data-scramble-text]").forEach((el) => {
          const text = el.dataset.scrambleText;
          ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            once: true,
            onEnter: () =>
              gsap.to(el, {
                duration: 1.1,
                ease: "none",
                scrambleText: { text, chars: "/_-01<>{}", speed: 0.5, revealDelay: 0.15 },
              }),
          });
        });

        // 4 — Gentle parallax drift.
        all("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax) || 0.12;
          gsap.fromTo(
            el,
            { yPercent: -amt * 100 },
            {
              yPercent: amt * 100,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });

      // Positions may have shifted while fonts / pins settled.
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [ready] }
  );
}
