import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { initSmoothScroll, destroySmoothScroll, getLenis, scrollToTarget } from "./lib/smoothScroll";
import { useReveals } from "./lib/useReveals";

import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import ScrollProgress from "./components/ScrollProgress";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import About from "./components/About";
import Lifecycle from "./components/Lifecycle";
import Projects from "./components/Projects";
import MoreWork from "./components/MoreWork";
import Stack from "./components/Stack";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  // `booted` flips when the preloader curtain starts lifting: hero intro + reveals start then.
  const [booted, setBooted] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    const lenis = initSmoothScroll();
    lenis?.stop(); // locked while the preloader runs
    return () => destroySmoothScroll();
  }, []);

  useEffect(() => {
    if (!booted) return;
    document.documentElement.classList.remove("is-loading");
    getLenis()?.start();
    ScrollTrigger.refresh();
    if (location.hash) scrollToTarget(location.hash, { immediate: true, focus: false });
  }, [booted]);

  const onReveal = useCallback(() => setBooted(true), []);

  useReveals(mainRef, booted);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Preloader onReveal={onReveal} />
      <Cursor />
      <ScrollProgress />
      <Nav booted={booted} />
      <main id="main" ref={mainRef}>
        <Hero booted={booted} />
        <Marquee />
        <About />
        <Lifecycle />
        <Projects />
        <MoreWork />
        <Stack />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
