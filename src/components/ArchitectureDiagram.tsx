import { useState } from "react";
import type { ArchNode } from "../data/types";

/** Boxes joined by moving dashes. Select one to read about it. */
export function ArchitectureDiagram({ nodes, note }: { nodes: ArchNode[]; note: string }) {
  const [at, setAt] = useState(0);
  return (
    <figure>
      <div className="flex flex-col md:flex-row" role="group" aria-label="Architecture">
        {nodes.map((n, i) => (
          <div key={n.id} className="flex flex-col items-center md:min-w-0 md:flex-1 md:flex-row">
            {i > 0 && <svg className="h-7 w-3 shrink-0 md:h-3 md:w-9" viewBox="0 0 36 12" preserveAspectRatio="none" aria-hidden="true"><path className="dash hidden md:block" d="M0 6h36" stroke="var(--cyan)" strokeWidth="2" fill="none" /><path className="dash md:hidden" d="M18 0v12" stroke="var(--cyan)" strokeWidth="5" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} /></svg>}
            <button type="button" onClick={() => setAt(i)} aria-pressed={i === at} className="grid w-full gap-0.5 rounded-lg border border-line bg-bg px-3 py-3 text-center transition hover:border-cyan aria-pressed:border-cyan aria-pressed:shadow-[0_0_26px_color-mix(in_srgb,var(--cyan)_28%,transparent)]"><b className="font-semibold">{n.label}</b><span className="text-sm text-muted">{n.sub}</span></button>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-[3.2em] sm:min-h-[1.6em]"><b className="font-semibold text-cyan">{nodes[at].label}.</b> {nodes[at].detail}</p>
      <figcaption className="mt-1 text-sm text-muted">{note}</figcaption>
    </figure>
  );
}
