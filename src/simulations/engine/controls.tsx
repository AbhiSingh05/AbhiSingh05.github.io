import { useSyncExternalStore, type ReactNode } from "react";
import type { Sim } from "./Sim";

/** Renders again whenever the simulation says something changed. */
export const useSim = (sim: Sim) => useSyncExternalStore(sim.subscribe, sim.getVersion);

export const Controls = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-x-4 gap-y-3">{children}</div>;
export const Act = ({ main, className = "", ...rest }: { main?: boolean; className?: string; onClick: () => void; children: ReactNode; disabled?: boolean; "aria-pressed"?: boolean }) => (
  <button type="button" className={`btn btn-small ${main ? "btn-main" : ""} aria-pressed:border-cyan aria-pressed:text-cyan ${className}`} {...rest} />
);
export const Toggle = ({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex min-h-10 cursor-pointer items-center gap-2 font-medium"><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />{label}</label>
);
export const Slider = ({ label, value, min, max, shown, onChange }: { label: string; value: number; min: number; max: number; shown?: string; onChange: (v: number) => void }) => (
  <label className="flex min-h-10 flex-wrap items-center gap-x-3 font-medium">
    <span>{label} <output className="font-bold text-cyan tabular-nums">{shown ?? value}</output></span>
    <input type="range" min={min} max={max} value={value} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))} className="w-40" />
  </label>
);
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; text: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="flex min-h-10 items-center gap-2 font-medium">{label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="field !w-auto !py-2">{options.map((o) => <option key={o.id} value={o.id}>{o.text}</option>)}</select>
    </label>
  );
}
export const Stat = ({ value, label, tone = "text-cyan" }: { value: ReactNode; label: string; tone?: string }) => (
  <p className="flex items-baseline gap-1.5 text-[.95rem]"><b className={`text-xl tabular-nums ${tone}`}>{value}</b>{label}</p>
);
export const Says = ({ sim }: { sim: Sim }) => <p aria-live="polite" className="min-h-[3.2em] font-medium text-cyan sm:min-h-[1.6em]">{sim.says}</p>;
export const Log = ({ sim, title = "Log" }: { sim: Sim; title?: string }) => (
  <div className="min-w-0 rounded-lg border border-line bg-bg p-3">
    <p className="mb-1 text-sm font-semibold text-muted">{title}</p>
    <ol className="h-32 overflow-y-auto font-mono text-[.82rem] leading-relaxed" tabIndex={0} aria-label={title}>
      {sim.log.length === 0 && <li className="text-muted">Nothing yet.</li>}
      {sim.log.map((l) => <li key={l.id} className={`break-words ${l.tone === "bad" ? "text-warn" : l.tone === "ok" ? "text-cyan" : "text-muted"}`}>{l.text}</li>)}
    </ol>
  </div>
);
export const Code = ({ title, children }: { title: string; children: string }) => (
  <div className="min-w-0 rounded-lg border border-line bg-bg p-3">
    <p className="mb-1 text-sm font-semibold text-muted">{title}</p>
    <pre tabIndex={0} aria-label={title} className="h-32 overflow-auto font-mono text-[.82rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{children}</pre>
  </div>
);
export const Two = ({ children }: { children: ReactNode }) => <div className="grid gap-3 md:grid-cols-2">{children}</div>;
/** The stages of a story, with the current one marked. */
export const Steps = ({ names, at }: { names: readonly string[]; at: number }) => (
  <ol className="flex flex-wrap gap-2" aria-label="Stages">
    {names.map((n, i) => <li key={n} aria-current={i === at ? "step" : undefined} className={`chip ${i === at ? "!border-cyan text-cyan" : i < at ? "text-ink" : "text-muted"}`}>{n}</li>)}
  </ol>
);
