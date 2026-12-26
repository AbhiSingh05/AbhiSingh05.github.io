import { AnimatePresence, m } from "motion/react";
import { ChevronDown, ExternalLink, Play } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { FaGithub } from "react-icons/fa6";
import { ArchitectureDiagram } from "../components/ArchitectureDiagram";
import { ProjectArt } from "../components/ProjectArt";
import { TechIcon } from "../components/TechIcon";
import { Button, DraftTag, Heading } from "../components/ui";
import { usePreferences } from "../context/Preferences";
import { useShowcase } from "../context/Showcase";
import { isDraft, showDrafts, visible } from "../data/drafts";
import { projects } from "../data/portfolio";
import type { Link, Project } from "../data/types";

const usable = (l?: Link) => (l?.url && (showDrafts || !isDraft(l)) ? l : undefined);

function Card({ project: p, wide }: { project: Project; wide: boolean }) {
  const { openSim } = useShowcase(), { still } = usePreferences(), [open, setOpen] = useState(false), card = useRef<HTMLElement>(null);
  const features = visible(p.features), study = visible(p.study), repo = usable(p.repo), demo = usable(p.demo), more = study.length > 0 || !!p.architecture;
  // The picture leans a little towards the pointer.
  const lean = (e: PointerEvent) => { if (still || e.pointerType !== "mouse" || !card.current) return; const r = card.current.getBoundingClientRect(); card.current.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`); card.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`); };
  const rest = () => { card.current?.style.setProperty("--rx", "0deg"); card.current?.style.setProperty("--ry", "0deg"); };
  return (
    <article ref={card} onPointerMove={lean} onPointerLeave={rest} className="glass p-4 transition-colors hover:border-edge sm:p-6">
      <div className={`grid gap-6 ${wide ? "lg:grid-cols-2 lg:gap-10" : ""}`}>
        <div className="[perspective:900px]"><ProjectArt project={p} className={`w-full overflow-hidden rounded-xl border border-line transition-transform duration-300 ease-out [transform:rotateX(var(--rx,0))_rotateY(var(--ry,0))] ${wide ? "aspect-[16/10]" : "aspect-video"}`} /></div>
        <div className="flex flex-col items-start">
          <h3 className={wide ? "!text-[1.75rem]" : "!text-[1.4rem]"}>{p.name}</h3><p className="font-semibold text-cyan">{p.kind}</p><p className="mt-3">{p.summary}</p>
          {features.length > 0 && <ul className="mt-4 grid w-full gap-x-6 gap-y-1.5 sm:grid-cols-2" aria-label="Key features">{features.map((f) => <li key={f.text} className="relative pl-5 before:absolute before:top-[.75em] before:left-0 before:h-0.5 before:w-2.5 before:bg-cyan">{f.text} <DraftTag of={f} /></li>)}</ul>}
          {p.stack.length > 0 && <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">{p.stack.map((t) => <li key={t} className="chip"><TechIcon name={t} />{t}</li>)}</ul>}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {demo && <Button main className="btn-small" href={demo.url}><ExternalLink size={16} /> Live demo<span className="sr-only"> of {p.name}</span> <DraftTag of={demo} /></Button>}
            {repo && <Button className="btn-small" href={repo.url}><FaGithub size={17} /> GitHub<span className="sr-only"> repository of {p.name}</span> <DraftTag of={repo} /></Button>}
            {p.sim && <Button className="btn-small" onClick={() => openSim(p.sim!)}><Play size={15} /> Try the simulation<span className="sr-only"> for {p.name}</span></Button>}
            {more && <Button className="btn-small" aria-expanded={open} aria-controls={`study-${p.id}`} onClick={() => setOpen(!open)}>Case study<span className="sr-only"> of {p.name}</span> <ChevronDown size={17} className={`transition-transform ${open ? "rotate-180" : ""}`} /></Button>}
          </div>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && <m.div id={`study-${p.id}`} className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.3, 0.7, 0.2, 1] }}>
          <div className="mt-6 grid gap-6 border-t border-line pt-6">
            {p.architecture && <ArchitectureDiagram {...p.architecture} />}
            <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">{study.map((s) => <div key={s.heading}><h4 className="font-semibold">{s.heading} <DraftTag of={s} /></h4><p className="mt-1 text-muted">{s.text}</p></div>)}</div>
          </div>
        </m.div>}
      </AnimatePresence>
    </article>
  );
}

export function Projects() {
  const [first, ...others] = visible(projects);
  return (
    <section id="projects" aria-labelledby="h-projects" className="wrap block-y">
      <Heading id="h-projects" note="Pictures without a screenshot are illustrations or simulations, not the product itself.">Featured projects</Heading>
      <div className="mt-9 grid items-start gap-6">
        <div data-reveal="" data-tour="projects"><Card project={first} wide /></div>
        <div className="grid items-start gap-6 lg:grid-cols-2">{others.map((p, i) => { const alone = others.length % 2 === 1 && i === others.length - 1; return <div key={p.id} data-reveal="" className={alone ? "lg:col-span-2" : undefined}><Card project={p} wide={alone} /></div>; })}</div>
      </div>
    </section>
  );
}
