import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Self-hosted fonts (no third-party requests):
// Bricolage Grotesque: variable display face (wght + wdth + opsz axes)
// Instrument Serif: editorial italic accents
// JetBrains Mono: labels & code (a nod to IntelliJ)
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "lenis/dist/lenis.css";

import "./styles/base.css";
import App from "./App.jsx";

// Always start at the top so the intro sequence plays from the hero.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (!location.hash) window.scrollTo(0, 0);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
