# Portfolio: notes for Claude

Personal portfolio of Anuj Mourya (Full Stack Java Developer, GitHub `Anuj1143`). React 19 + Vite 8, GSAP 3.15 (all plugins free), native scrolling (Lenis was removed for performance). No router, single page.

- **Content changes go in `src/data/profile.js` only.** Facts there were verified against the résumé and the public repos; keep it that way (check the repo before adding a claim).
- Motion tokens: `src/lib/gsap.js`. Declarative reveals: `src/lib/useReveals.js` (`data-split="lines"`, `data-reveal`, `data-scramble-text`, `data-parallax`).
- Every animation lives inside `gsap.matchMedia()` with `MQ.motion`; reduced-motion users must get fully visible static content.
- Never put a CSS `transition` on `transform` for an element GSAP animates (it fights GSAP; this broke the hero badge once). Put the hover transform on a child.
- **Performance budget** (the site lagged before these were removed; keep them out): no full-screen animated overlays (film grain), no `mix-blend-mode` cursor, no `backdrop-filter` on fixed bars, no animating `font-variation-settings` on big type (use transforms), no smooth-scroll library, no `will-change` on many/large elements, no per-frame JS loops (`gsap.ticker`, `repeat: -1`). Infinite motion = CSS keyframes with class `loop` inside a section using `usePlayWhenVisible`.
- Colours: tokens in `src/styles/base.css` (frost `--paper`, midnight `--ink`, violet `--accent`, `--accent-soft` for small text on dark, `--accent-ink` for small text on light, `--on-accent` white, `--mint`). Never hard-code colours in components.
- Avatar: `src/assets/avatar.svg` (original cartoon, imported `?raw` by `Avatar.jsx`, parts animated in `Avatar.css`). After changing it, regenerate `public/og.jpg`: compose a 1200×630 SVG (viewBox only, no width/height), `qlmanage -t -s 1200 -o <dir> og.svg`, `sips -c 630 1200 <dir>/og.svg.png --out og.png`, `sips -s format jpeg -s formatOptions 88 og.png --out public/og.jpg`.
- The pinned `Lifecycle` timeline uses step = 0.5 travel + 0.5 hold; keep panels readable if you add steps.
- Verify in the browser at 1440×900 and 375×812 (the in-app browser pane must be visible or GSAP's rAF ticker stalls).
- Build: `npm run build` (base `./`, so `dist/` works on any sub-path). Deploy workflow: `.github/workflows/deploy.yml` → GitHub Pages at https://anuj1143.github.io/ (remote `origin` = `Anuj1143/Anuj1143.github.io`).
- Git identity is set per-repo to `Anuj Mourya <161029725+Anuj1143@users.noreply.github.com>`; the machine's global identity belongs to a different account, so don't change the local one.
- Reusable recipes for this kind of site live in the personal skill `gsap-motion-portfolio`.
