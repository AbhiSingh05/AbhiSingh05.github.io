import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { gsap } from "gsap";

type Theme = "dark" | "light";
interface Preferences {
  theme: Theme;
  toggleTheme: () => void;
  /** The visitor stopped decorative motion, or their system asks for less of it. */
  still: boolean;
  reduced: boolean;
  toggleMotion: () => void;
}
const Context = createContext<Preferences | null>(null);
const query = "(prefers-reduced-motion: reduce)";

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "light" ? "light" : "dark"));
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia(query).matches);

  useEffect(() => {
    const media = matchMedia(query), update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", theme === "dark" ? "#070a1c" : "#f3f4fc");
  }, [theme]);
  const still = paused || reduced;
  useEffect(() => {
    document.documentElement.classList.toggle("still", still);
    // Finish every running reveal at once, so nothing stays half visible.
    if (still) gsap.globalTimeline.timeScale(1000); else gsap.globalTimeline.timeScale(1);
  }, [still]);

  const toggleTheme = useCallback(() => setTheme((t) => {
    const next = t === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch { /* private mode: the choice lasts for this visit */ }
    return next;
  }), []);
  const toggleMotion = useCallback(() => setPaused((p) => !p), []);
  const value = useMemo(() => ({ theme, toggleTheme, still, reduced, toggleMotion }), [theme, toggleTheme, still, reduced, toggleMotion]);
  return <Context value={value}>{children}</Context>;
}
export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error("usePreferences needs a PreferencesProvider");
  return value;
}
