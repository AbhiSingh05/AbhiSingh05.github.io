import { AnimatePresence, m } from "motion/react";
import { ArrowUp, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useShowcase } from "../context/Showcase";
import { useActiveSection } from "../hooks/useActiveSection";
import { Bit } from "./Bit";

/** What Bit says when a section is reached for the first time. */
const LINES: Record<string, string> = {
  about: "Want the short version? Press me for a tour.", experience: "Pick a duty to read more.", "ai-security": "Open an attack, then switch the defences off.", playground: "All of these really run. Open one.",
  skills: "Pick a project or a skill.", projects: "Open a case study.", contact: "Thanks for reading this far!",
};
const IDS = ["top", "about", "experience", "ai-security", "playground", "skills", "projects", "education", "achievements", "contact"];

export function Corner() {
  const { startTour, tour, sim } = useShowcase(), active = useActiveSection(IDS);
  const [gone, setGone] = useState(false), [line, setLine] = useState(""), [told] = useState(() => new Set<string>());
  useEffect(() => {
    if (!LINES[active] || told.has(active)) return;
    told.add(active); setLine(LINES[active]); const t = setTimeout(() => setLine(""), 5000); return () => { clearTimeout(t); setLine(""); };
  }, [active, told]);
  const [rising, setRising] = useState(false);
  // On a phone the arrow would cover text, so it appears only while scrolling back up.
  useEffect(() => {
    let last = scrollY; const move = () => { if (Math.abs(scrollY - last) > 8) { setRising(scrollY < last); last = scrollY; } };
    addEventListener("scroll", move, { passive: true }); return () => removeEventListener("scroll", move);
  }, []);
  const show = active !== "" && active !== "top" && !tour && !sim;
  return (
    <AnimatePresence>
      {show && (
        <m.div key="up" className={`fixed bottom-4 left-4 z-20 sm:bottom-6 sm:left-6 ${rising ? "" : "max-sm:invisible"}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
          <a href="#top" className="icon-btn !size-11 bg-raised" aria-label="Back to top"><ArrowUp size={19} /></a>
        </m.div>
      )}
      {show && !gone && (
        <m.div key="bit" className="pointer-events-none fixed right-3 bottom-3 z-20 flex items-end gap-2 sm:right-6 sm:bottom-5" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}>
          <AnimatePresence>{line && <m.p className="mb-4 hidden max-w-56 rounded-xl border border-edge bg-raised px-3.5 py-2.5 text-[.95rem] leading-snug sm:block" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>{line}</m.p>}</AnimatePresence>
          <div className="group pointer-events-auto relative">
            <button type="button" onClick={startTour} aria-label="Start the guided tour" className="block w-13 sm:w-17"><Bit face={active === "contact" ? "happy" : "calm"} waving={active === "contact"} /></button>
            <button type="button" onClick={() => setGone(true)} aria-label="Hide the guide" className="absolute -top-3 -right-1 grid size-6 place-items-center rounded-full border border-edge bg-raised text-muted hover:text-cyan"><X size={12} /></button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
