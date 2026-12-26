import { useEffect, useRef } from "react";
import { usePreferences } from "../../context/Preferences";
import { useShowcase } from "../../context/Showcase";
import type { Sim } from "./Sim";
import { Painter } from "./painter";

interface Props { sim: Sim; label: string; paused?: boolean; preview?: boolean; className?: string }

/** The canvas a simulation is painted on. It rests while it is off screen, and previews hold still for visitors who prefer less motion. */
export function Stage({ sim, label, paused = false, preview = false, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { still } = usePreferences();
  const { sim: open } = useShowcase();
  // Previews also rest behind an open dialog.
  const stop = paused || (preview && (still || open !== null));

  useEffect(() => {
    const el = canvas.current!, painter = new Painter(el.getContext("2d")!);
    painter.still = still;
    let frame = 0, last = 0, seen = false, nextDemo = 0;
    const paint = () => { if (!painter.w) return; painter.clock = sim.clock; painter.clear(); sim.draw(painter); };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // Small previews are fine at 30 frames a second.
      if (preview && now - last < 30) return;
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (preview && sim.clock >= nextDemo) { if (nextDemo) sim.reset(); sim.demo(); nextDemo = sim.demoEvery; }
      sim.tick(dt); paint();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (seen && !stop && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } else paint();
    };
    if (preview && stop && sim.clock === 0) { sim.demo(); for (let i = 0; i < 50; i++) sim.tick(0.04); }
    const size = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      const dpr = Math.min(2, devicePixelRatio || 1); el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      painter.resize(w, h, dpr, preview); paint();
    });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; update(); });
    size.observe(el); view.observe(el); document.addEventListener("visibilitychange", update);
    const off = sim.subscribe(() => { if (stop) paint(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); document.removeEventListener("visibilitychange", update); off(); };
  }, [sim, stop, preview, still]);

  return <canvas ref={canvas} role="img" aria-label={label} className={`block w-full ${className}`} />;
}
