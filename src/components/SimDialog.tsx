import { Pause, Play, RotateCcw, X } from "lucide-react";
import { use, useEffect, useMemo, useState, type FC, Suspense } from "react";
import { useShowcase } from "../context/Showcase";
import { simById, type SimInfo } from "../data/simulations";
import type { Sim } from "../simulations/engine/Sim";
import { Stage } from "../simulations/engine/Stage";
import type { SimModule } from "../simulations/engine/types";
import { Modal } from "./Modal";

const loaded = new Map<string, Promise<SimModule>>();
/** The code of one simulation, fetched once. */
export function loadSim(info: SimInfo) {
  let p = loaded.get(info.id);
  if (!p) { p = info.load().then((mod) => mod.default); p.catch(() => loaded.delete(info.id)); loaded.set(info.id, p); }
  return p;
}
export const makeSim = (mod: SimModule) => { const sim = mod.create(); sim.reset(); return sim; };

export function SimDialog() {
  const { sim, closeSim, tour } = useShowcase();
  return (
    <Modal open={sim !== null} onClose={closeSim} labelledBy="sim-title" modal={!tour} marker={{ "data-sim-dialog": "" }} className={tour ? "mb-72" : ""}>
      {sim && <Body key={sim} info={simById(sim)} />}
    </Modal>
  );
}
function Body({ info }: { info: SimInfo }) {
  const { closeSim } = useShowcase();
  const [control, setControl] = useState<{ sim: Sim } | null>(null), [paused, setPaused] = useState(false);
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <h2 id="sim-title" className="mr-auto min-w-0 flex-1 !text-[clamp(1.25rem,3vw,1.9rem)]">{info.title}</h2>
        <button type="button" className="btn btn-small" onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}<span className="max-sm:sr-only">{paused ? "Resume" : "Pause"}</span></button>
        <button type="button" className="btn btn-small" onClick={() => { control?.sim.reset(); setPaused(false); }}><RotateCcw size={15} /><span className="max-sm:sr-only">Reset</span></button>
        <button type="button" className="icon-btn" onClick={closeSim} aria-label="Close simulation"><X size={18} /></button>
      </div>
      <p className="max-w-3xl"><span className="mr-2 inline-block rounded border border-edge px-1.5 text-sm font-semibold text-violet">Simulated data</span>{info.intro}</p>
      <Suspense fallback={<div className="grid aspect-[4/5] place-items-center rounded-xl border border-line bg-bg text-muted sm:aspect-[2/1]">Loading the simulation</div>}><Loaded info={info} paused={paused} onReady={setControl} /></Suspense>
      <details className="rounded-lg border border-line p-4"><summary className="cursor-pointer font-semibold">How it works</summary><p className="mt-2 max-w-3xl text-muted">{info.how}</p></details>
    </div>
  );
}
function Loaded({ info, paused, onReady }: { info: SimInfo; paused: boolean; onReady: (c: { sim: Sim }) => void }) {
  const mod = use(loadSim(info)), sim = useMemo(() => makeSim(mod), [mod]), Panel = mod.Panel as unknown as FC<{ sim: Sim }>;
  const { tour, scene } = useShowcase(), touring = tour !== null;
  useEffect(() => { onReady({ sim }); if (touring) sim.demo(); else if (scene) sim.cue(scene); }, [sim, touring, scene, onReady]);
  return (
    <>
      <div className="relative overflow-hidden rounded-xl border border-edge">
        <Stage sim={sim} paused={paused || !!tour?.paused} label={`Animated diagram: ${info.title}. Its state is described in the text below.`} className="aspect-[4/5] sm:aspect-[2/1]" />
      </div>
      <Panel sim={sim} />
    </>
  );
}
