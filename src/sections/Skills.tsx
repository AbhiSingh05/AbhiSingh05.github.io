import { useCallback, useEffect, useRef, useState } from "react";
import { TechIcon } from "../components/TechIcon";
import { Heading } from "../components/ui";
import { visible } from "../data/drafts";
import { projects, skillGroups } from "../data/portfolio";

const works = visible(projects).filter((p) => p.stack.some((t) => skillGroups.some((g) => g.skills.includes(t))));
type Pick = { project: string } | { skill: string };
interface Wire { project: string; group: string; d: string }

export function Skills() {
  const [pick, setPick] = useState<Pick>({ project: works[0].id }), [wires, setWires] = useState<Wire[]>([]);
  const map = useRef<HTMLDivElement>(null);
  const litProjects = "project" in pick ? works.filter((p) => p.id === pick.project) : works.filter((p) => p.stack.includes(pick.skill));
  const uses = (skill: string) => ("skill" in pick ? pick.skill === skill : litProjects.some((p) => p.stack.includes(skill)));

  /* One curve from every project to every group it draws on, measured from the page. */
  const measure = useCallback(() => {
    const box = map.current; if (!box) return;
    const o = box.getBoundingClientRect(), mid = (el: Element, side: "left" | "right") => { const r = el.getBoundingClientRect(); return { x: r[side] - o.left, y: r.top + r.height / 2 - o.top }; };
    setWires(works.flatMap((p) => skillGroups.filter((g) => g.skills.some((s) => p.stack.includes(s))).map((g) => {
      const a = mid(box.querySelector(`[data-project="${p.id}"]`)!, "right"), b = mid(box.querySelector(`[data-group="${g.name}"]`)!, "left"), k = (b.x - a.x) / 2;
      return { project: p.id, group: g.name, d: `M${a.x} ${a.y}C${a.x + k} ${a.y} ${b.x - k} ${b.y} ${b.x - 10} ${b.y}` };
    })));
  }, []);
  useEffect(() => { const size = new ResizeObserver(measure); size.observe(map.current!); document.fonts.ready.then(measure); return () => size.disconnect(); }, [measure]);
  const lit = (w: Wire) => litProjects.some((p) => p.id === w.project) && ("project" in pick || skillGroups.find((g) => g.name === w.group)!.skills.includes(pick.skill));
  const says = "project" in pick ? `${litProjects[0].name} uses ${skillGroups.flatMap((g) => g.skills).filter((s, i, all) => all.indexOf(s) === i && uses(s)).join(", ")}.` : litProjects.length ? `${pick.skill} was used in ${litProjects.map((p) => p.name).join(", ")}.` : `${pick.skill} is part of my toolkit. None of the projects listed here name it in their stack.`;

  return (
    <section id="skills" aria-labelledby="h-skills" className="wrap block-y">
      <Heading id="h-skills" note="Pick a project to see what went into it, or a skill to see where it was used.">Technical skills</Heading>
      <div ref={map} data-tour="skills" className="relative mt-9 grid items-center gap-y-8 md:grid-cols-[13.5rem_1fr] md:gap-x-20 lg:gap-x-28">
        <svg className="pointer-events-none absolute inset-0 hidden size-full overflow-visible md:block" aria-hidden="true" fill="none">
          {wires.map((w) => { const on = lit(w); return <g key={w.project + w.group}><path d={w.d} stroke={on ? "var(--cyan)" : "var(--violet)"} strokeWidth={on ? 2 : 1.2} opacity={on ? 0.85 : 0.22} className="transition-opacity" />{on && <path d={w.d} pathLength="1" className="spark" stroke="var(--lime)" strokeWidth="3.5" strokeLinecap="round" />}</g>; })}
        </svg>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-1" role="group" aria-label="Projects">
          {works.map((p) => <button key={p.id} type="button" data-project={p.id} aria-pressed={litProjects.includes(p)} onClick={() => setPick({ project: p.id })} className="rounded-lg border border-line bg-raised px-4 py-3 text-left transition hover:border-cyan aria-pressed:border-cyan aria-pressed:shadow-[0_0_24px_color-mix(in_srgb,var(--cyan)_25%,transparent)]"><b className="block leading-snug font-semibold">{p.name}</b><span className="text-sm text-muted">{p.kind}</span></button>)}
        </div>
        <dl className="divide-y divide-line">
          {skillGroups.map((g) => (
            <div key={g.name} data-group={g.name} className="grid gap-x-4 gap-y-2 py-4 sm:grid-cols-[9.5rem_1fr] sm:items-center">
              <dt className="font-semibold text-cyan">{g.name}</dt>
              <dd><ul className="flex flex-wrap gap-2">{g.skills.map((s) => <li key={s}><button type="button" onClick={() => setPick({ skill: s })} aria-pressed={uses(s)} className="chip min-h-10 bg-raised text-muted transition hover:-translate-y-0.5 hover:border-cyan hover:text-ink aria-pressed:border-cyan aria-pressed:bg-[color-mix(in_srgb,var(--cyan)_14%,var(--raised))] aria-pressed:text-ink"><TechIcon name={s} />{s}</button></li>)}</ul></dd>
            </div>
          ))}
        </dl>
        <p aria-live="polite" className="min-h-[3.2em] text-muted md:col-start-2">{says}</p>
      </div>
    </section>
  );
}
