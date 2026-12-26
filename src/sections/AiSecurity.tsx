import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { SimPreview } from "../components/SimPreview";
import { Heading } from "../components/ui";
import { useShowcase } from "../context/Showcase";
import { attacks } from "../data/attacks";
import type { Sim } from "../simulations/engine/Sim";
import { useSim } from "../simulations/engine/controls";

const Caption = ({ sim }: { sim: Sim }) => { useSim(sim); return <>{sim.says}</>; };

export function AiSecurity() {
  const { openSim } = useShowcase(), [sim, setSim] = useState<Sim | null>(null);
  // Pointing at an attack plays it in the picture.
  const show = (id: string) => { if (!sim) return; sim.reset(); sim.cue(id); };
  return (
    <section id="ai-security" aria-labelledby="h-ai" className="wrap block-y">
      <Heading id="h-ai" note="Eight ways an AI system can be attacked, and what stops each one. Open an attack, then switch the defences off and see what changes. A scripted example, no real model is involved.">AI security</Heading>
      <div className="mt-9 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[1.15fr_1fr]" data-tour="ai-security">
        <div data-reveal="" className="min-w-0 lg:sticky lg:top-24">
          <SimPreview id="aisec" onSim={setSim} className="aspect-[4/3] rounded-xl border border-edge" />
          <p aria-hidden="true" className="mt-3 min-h-[3.2em] font-medium text-cyan">{sim && <Caption sim={sim} />}</p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {attacks.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => openSim("aisec", a.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(a.id); }} className="group flex w-full items-center gap-4 py-3.5 text-left">
                <span className="flex-1"><b className="block font-semibold transition-colors group-hover:text-cyan">{a.name}</b><span className="text-muted">{a.answer}</span></span>
                <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-cyan transition-transform group-hover:translate-x-1" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
