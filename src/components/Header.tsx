import { AnimatePresence, m, useScroll, useSpring } from "motion/react";
import { Menu, Moon, Pause, Play, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePreferences } from "../context/Preferences";
import { person } from "../data/portfolio";
import { useActiveSection } from "../hooks/useActiveSection";

const NAV = [["about", "About"], ["experience", "Experience"], ["ai-security", "AI security"], ["playground", "Playground"], ["skills", "Skills"], ["projects", "Projects"], ["education", "Education"], ["achievements", "Achievements"], ["contact", "Contact"]] as const;
const IDS = ["top", ...NAV.map(([id]) => id)];

export function Header() {
  const { theme, toggleTheme, still, reduced, toggleMotion } = usePreferences();
  const active = useActiveSection(IDS), [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll(), progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40 });
  useEffect(() => {
    if (!open) return;
    const wide = matchMedia("(min-width: 79rem)"), close = () => setOpen(false), key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    wide.addEventListener("change", close); addEventListener("keydown", key);
    return () => { wide.removeEventListener("change", close); removeEventListener("keydown", key); };
  }, [open]);
  const link = (id: string, text: string, big = false) => (
    <a key={id} href={`#${id}`} onClick={() => setOpen(false)} aria-current={active === id ? "true" : undefined} className={`transition-colors hover:text-cyan aria-[current]:text-cyan ${big ? "border-b border-line py-3.5 text-xl font-semibold" : "text-[.98rem] font-medium"}`}>{text}</a>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-(--bar) backdrop-blur-md">
      <div className="flex items-center gap-3 px-[clamp(1.25rem,4.5vw,3.5rem)] py-3">
        <a href="#top" className="mr-auto leading-tight font-bold [font-stretch:112%] hover:text-cyan">{person.name}</a>
        <nav aria-label="Sections" className="hidden gap-[clamp(.9rem,1.7vw,1.6rem)] min-[79rem]:flex">{NAV.map(([id, text]) => link(id, text))}</nav>
        <div className="flex gap-2">
          {!reduced && <button type="button" className="icon-btn max-[25rem]:hidden" onClick={toggleMotion} aria-label={still ? "Resume motion" : "Pause motion"}>{still ? <Play size={17} /> : <Pause size={17} />}</button>}
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
          <button type="button" className="icon-btn min-[79rem]:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      <m.div className="absolute inset-x-0 -bottom-px h-[3px] origin-left bg-linear-to-r from-cyan via-violet to-lime" style={{ scaleX: progress }} aria-hidden="true" />
      <AnimatePresence>
        {open && <m.nav id="menu" aria-label="Sections" className="absolute inset-x-0 top-full grid max-h-[calc(100dvh-4.2rem)] overflow-y-auto border-b border-line bg-bg px-[clamp(1.25rem,4.5vw,3.5rem)] pt-2 pb-6 min-[79rem]:hidden" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>{NAV.map(([id, text]) => link(id, text, true))}{!reduced && <button type="button" onClick={toggleMotion} className="flex items-center gap-2 py-3.5 text-left text-lg font-semibold min-[25rem]:hidden">{still ? <Play size={17} /> : <Pause size={17} />}{still ? "Resume motion" : "Pause motion"}</button>}</m.nav>}
      </AnimatePresence>
    </header>
  );
}
