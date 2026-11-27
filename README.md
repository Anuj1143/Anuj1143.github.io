# Anuj Mourya: Portfolio

A motion-designed portfolio for a full-stack Java developer (Spring Boot × React), built with **React 19 + Vite**, **GSAP 3.15** (ScrollTrigger, SplitText, ScrambleText, CustomEase) and **Lenis** smooth scroll.

The concept: the site is framed as an **HTTP request**. Sections are routes (`GET /about`, `TRACE /request`, `POST /contact`), the preloader is a Spring Boot startup log, and the centrepiece pins the page while one real login request from the Auth App travels through the filter chain, controller, service, repository and database, then returns `200 OK`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve the production build
```

## Update the content

**Everything the site says lives in [`src/data/profile.js`](src/data/profile.js)**: name, links, stats, projects, the lifecycle code snippets, skills and experience. Edit that file and the layout and animations adapt. Assets live in `public/` (`anuj.jpg`, `Anuj_Mourya_Resume.pdf`, `favicon.svg`).

- Add a project: append to `projects` (the `visual` key picks a mock-up in `src/components/ProjectVisuals.jsx`; reuse one or add a new component to `VISUALS`).
- Hide the phone number: set `profile.phone = null`.
- New résumé: replace `public/Anuj_Mourya_Resume.pdf` (keep the file name or update `profile.resume`).

## Motion system

| Where | What |
| --- | --- |
| `src/lib/gsap.js` | Plugin registration and **motion tokens** (eases `am-out` / `am-inOut`, durations, staggers, media queries). Tune the site's feel here. |
| `src/lib/smoothScroll.js` | Lenis driven by `gsap.ticker`, synced to ScrollTrigger; `scrollToTarget()` for anchors (also moves focus). |
| `src/lib/useReveals.js` | Declarative reveals: add `data-split="lines"`, `data-reveal`, `data-scramble-text` or `data-parallax` to any element. |
| Components | Bespoke timelines: preloader boot log, hero char rise + variable-font "living type", velocity marquee, scroll-lit statement, pinned request lifecycle, stacking project cards, bento spotlight, timeline draw, kinetic contact headline. |

**Accessibility:** all motion runs inside `gsap.matchMedia()`. With *Reduce motion* turned on, the preloader, smooth scroll, pins and reveals are skipped and the content is simply there. The custom cursor only appears on fine pointers. In-page links move keyboard focus.

## Deploy

The site is set up for **GitHub Pages at https://anuj1143.github.io/** (repo `Anuj1143/Anuj1143.github.io`; the `origin` remote already points there).

1. On GitHub, create a new **public** repository named exactly `Anuj1143.github.io`, with no README, license or .gitignore.
2. Push from this folder: `git push -u origin main`. The remote URL includes the `Anuj1143` username, so git asks for that account's password. Paste a [personal access token](https://github.com/settings/tokens) with the `repo` and `workflow` scopes (GitHub rejects account passwords, and pushing `.github/workflows/` needs `workflow`).
3. In the repo, go to *Settings → Pages → Build and deployment → Source* and choose **GitHub Actions**.
4. Open *Actions → Deploy to GitHub Pages → Run workflow* (only needed the first time, since the push ran before Pages was switched on). Every later push to `main` redeploys automatically.

If you host it somewhere else, update `og:url`, `og:image` and `canonical` in `index.html` (and `profile.host` in `src/data/profile.js`). Because `base: "./"` is set in `vite.config.js`, the build itself works on any host or sub-path.

**Vercel / Netlify:** import the repo; build command `npm run build`, output directory `dist`.

## Credits

Fonts (self-hosted via Fontsource, OFL): Bricolage Grotesque, Instrument Serif, JetBrains Mono. GSAP is free for commercial use.
