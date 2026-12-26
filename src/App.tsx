import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Corner } from "./components/Corner";
import { Header } from "./components/Header";
import { SimDialog } from "./components/SimDialog";
import { Sky } from "./components/Sky";
import { Tour } from "./components/Tour";
import { PreferencesProvider } from "./context/Preferences";
import { ShowcaseProvider } from "./context/Showcase";
import { person } from "./data/portfolio";
import { useReveal } from "./hooks/useReveal";
import { About } from "./sections/About";
import { AiSecurity } from "./sections/AiSecurity";
import { Achievements } from "./sections/Achievements";
import { Contact } from "./sections/Contact";
import { Education } from "./sections/Education";
import { Experience } from "./sections/Experience";
import { Gallery } from "./sections/Gallery";
import { Hero } from "./sections/Hero";
import { Playground } from "./sections/Playground";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";

/** The loading screen stays at least this long after the page opened, so it never just flickers. */
const SHORTEST = 1100;

function Page() {
  const main = useReveal<HTMLElement>(), [started, setStarted] = useState(false);
  useEffect(() => {
    const boot = document.getElementById("boot"), wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.max(0, SHORTEST - performance.now());
    const t = setTimeout(() => {
      boot?.classList.add("done"); setTimeout(() => boot?.remove(), 500); setStarted(true);
      // The browser looked for #section before React had drawn it.
      if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }, wait);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <a href="#playground" className="fixed -top-20 left-4 z-50 rounded bg-lime px-4 py-3 font-semibold text-on-lime focus:top-4">Skip to the playground</a>
      <Sky />
      <Header />
      <main ref={main}><Hero started={started} /><About /><Experience /><AiSecurity /><Playground /><Skills /><Projects /><Education /><Achievements /><Gallery /><Contact /></main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-4 py-8 pb-24 text-muted"><p>© {new Date().getFullYear()} {person.name}</p><a href="#top" className="flex items-center gap-1.5 hover:text-cyan">Back to top <ArrowUp size={16} /></a></footer>
      <Corner />
      <SimDialog />
      <Tour />
    </>
  );
}
export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user"><PreferencesProvider><ShowcaseProvider><Page /></ShowcaseProvider></PreferencesProvider></MotionConfig>
    </LazyMotion>
  );
}
