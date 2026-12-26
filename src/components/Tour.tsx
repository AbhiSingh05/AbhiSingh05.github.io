import { AnimatePresence, m } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, SkipForward, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePreferences } from "../context/Preferences";
import { useShowcase } from "../context/Showcase";
import { Bit } from "./Bit";

/** The spotlight and the control panel of the guided tour. */
export function Tour() {
  const { tour } = useShowcase();
  return <AnimatePresence>{tour && <Running key="tour" />}</AnimatePresence>;
}

function Running() {
  const { tour, goTo, setPaused, exitTour } = useShowcase(), { still } = usePreferences();
  const last = useRef(tour!), light = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null);
  if (tour) last.current = tour;
  const { stops, at, paused } = last.current, stop = stops[at], end = at === stops.length - 1;
  const spent = useRef(0), [ready, setReady] = useState(false);

  const next = useCallback(() => (end ? exitTour() : goTo(at + 1)), [end, at, goTo, exitTour]);

  // Bring the target into view, with room for the panel below it.
  useEffect(() => {
    spent.current = 0;
    if (stop.sim) return;
    const el = document.querySelector(stop.target); if (!el) return;
    const r = el.getBoundingClientRect(), room = innerHeight - 72 - (panel.current?.offsetHeight ?? 200) - 40, top = r.top + scrollY - 72 - Math.max(16, (room - r.height) / 2 + 16);
    scrollTo({ top, behavior: still ? "auto" : "smooth" });
  }, [stop, still]);

  // One loop keeps the spotlight on its target and the clock running.
  useEffect(() => {
    let frame = 0, before = performance.now(); const now = { x: innerWidth / 2 - 100, y: innerHeight / 2 - 60, w: 200, h: 120 }; let placed = false;
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop); const dt = Math.min(0.5, (time - before) / 1000); before = time;
      const r = document.querySelector(stop.target)?.getBoundingClientRect(), box = light.current;
      if (r && box && !stop.sim) {
        const to = { x: Math.max(6, r.left - 14), y: Math.max(66, r.top - 12), w: 0, h: 0 }; to.w = Math.min(innerWidth - 6, r.right + 14) - to.x; to.h = Math.max(40, Math.min(innerHeight - 8, r.bottom + 12) - to.y);
        const k = still ? 1 : 1 - Math.exp(-dt * 13); for (const key of ["x", "y", "w", "h"] as const) now[key] += (to[key] - now[key]) * k;
        Object.assign(box.style, { transform: `translate(${now.x}px, ${now.y}px)`, width: `${now.w}px`, height: `${now.h}px` });
        if (!placed) { placed = true; setReady(true); }
      }
      if (!paused && !document.hidden) { spent.current += dt; if (spent.current >= stop.takes) { spent.current = 0; if (!end) next(); else setPaused(true); } }
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, spent.current / stop.takes)})`;
    };
    frame = requestAnimationFrame(loop); return () => cancelAnimationFrame(frame);
  }, [stop, paused, end, next, setPaused, still]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null; panel.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement, typing = el.matches("input, select, textarea"), pressable = el.closest("button, a, summary");
      if (e.key === "Escape") { e.preventDefault(); exitTour(); }
      else if (typing) return;
      else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(at - 1); }
      else if (e.key === " " && !pressable) { e.preventDefault(); setPaused(!paused); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [at, paused, next, goTo, setPaused, exitTour]);

  return (
    <>
      {!stop.sim && <m.div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} exit={{ opacity: 0 }}><div ref={light} className="absolute top-0 left-0 rounded-2xl border-2 border-cyan shadow-[0_0_0_200vmax_rgb(3_5_18/.62),0_0_44px_rgb(63_233_255/.5)]" /></m.div>}
      <m.div ref={panel} role="region" aria-label="Guided tour" tabIndex={-1} className="fixed inset-x-0 bottom-3 z-[60] mx-auto w-[min(46rem,100%-1.5rem)] rounded-2xl border border-edge bg-raised p-3.5 shadow-[0_10px_60px_rgb(0_0_0/.5)] outline-none sm:bottom-6 sm:p-5" initial={{ y: 140, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 140, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
        <div className="flex gap-1" aria-hidden="true">
          {stops.map((s, i) => <i key={s.title} className="relative h-1.5 overflow-hidden rounded-full bg-line" style={{ flex: s.takes }}>{i < at && <i className="absolute inset-0 bg-cyan" />}{i === at && <i ref={bar} className="absolute inset-0 origin-left bg-lime" />}</i>)}
        </div>
        <div className="mt-3 flex items-center gap-4">
          <Bit face={at === 0 || end ? "happy" : "calm"} waving={at === 0 || end} className="w-14 shrink-0 sm:w-[4.6rem]" />
          <div aria-live="polite" className="min-h-[5.6rem] flex-1 sm:min-h-[4.6rem]"><p className="text-lg leading-snug font-bold [font-stretch:112%]">{stop.title}</p><p className="mt-0.5 leading-snug">{stop.text}</p></div>
        </div>
        <div className="mt-3 flex items-center gap-2 max-sm:gap-1.5 max-sm:[&_.icon-btn]:size-9">
          <span className="mr-auto text-sm whitespace-nowrap text-muted tabular-nums">{at + 1} of {stops.length}</span>
          <button type="button" className="icon-btn" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume tour" : "Pause tour"}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
          <button type="button" className="icon-btn" onClick={() => goTo(at - 1)} disabled={at === 0} aria-label="Previous stop"><ChevronLeft size={19} /></button>
          {!end && <button type="button" className="icon-btn" onClick={() => goTo(stops.length - 1)} aria-label="Skip to the end"><SkipForward size={17} /></button>}
          <button type="button" className="icon-btn" onClick={exitTour} aria-label="Exit tour"><X size={18} /></button>
          <button type="button" className="btn btn-main btn-small" onClick={next}>{end ? "Finish" : "Next"}{!end && <ChevronRight size={17} />}</button>
        </div>
        <p className="mt-2 hidden text-sm text-muted [@media(hover:hover)]:sm:block">Arrow keys move, space pauses, Esc exits.</p>
      </m.div>
    </>
  );
}
