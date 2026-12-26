import { useEffect, useRef, useState } from "react";
import { simById } from "../data/simulations";
import type { SimId } from "../data/types";
import { useInView } from "../hooks/useInView";
import type { Sim } from "../simulations/engine/Sim";
import { Stage } from "../simulations/engine/Stage";
import { loadSim, makeSim } from "./SimDialog";

/** A simulation playing by itself at card size. Its code arrives when the card comes near. */
export function SimPreview({ id, onSim, className = "" }: { id: SimId; onSim?: (sim: Sim) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null), near = useInView(box, "300px", true), [sim, setSim] = useState<Sim | null>(null);
  useEffect(() => {
    if (!near) return;
    let here = true; loadSim(simById(id)).then((mod) => { if (!here) return; const made = makeSim(mod); setSim(made); onSim?.(made); }, () => { /* the card still opens the dialog, which tries again */ });
    return () => { here = false; };
  }, [near, id, onSim]);
  return <div ref={box} className={`overflow-hidden bg-[#070a1c] ${className}`}>{sim && <Stage sim={sim} preview label={`Preview: ${simById(id).title}`} className="h-full" />}</div>;
}
