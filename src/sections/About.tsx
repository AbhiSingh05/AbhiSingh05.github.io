import { ArrowRight, Cloud, Factory, Layers } from "lucide-react";
import { Heading } from "../components/ui";
import { useShowcase } from "../context/Showcase";
import { person } from "../data/portfolio";

const ICONS = [Layers, Cloud, Factory];

export function About() {
  const { openSim } = useShowcase();
  return (
    <section id="about" aria-labelledby="h-about" className="wrap block-y">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" data-tour="about">
        <div>
          <Heading id="h-about">About me</Heading>
          {person.about.map((p) => <p key={p} data-reveal="" className="mt-5 max-w-[38rem]">{p}</p>)}
        </div>
        <ul className="grid content-start divide-y divide-line">
          {person.pillars.map((p, i) => {
            const Icon = ICONS[i];
            const inside = <><Icon size={26} className="mt-1 shrink-0 text-cyan" aria-hidden="true" /><span className="flex-1"><b className="block text-xl font-bold [font-stretch:114%] group-hover:text-cyan">{p.title}</b><span className="mt-1 block text-muted">{p.text}</span><span className="mt-2 inline-flex items-center gap-1.5 font-semibold text-cyan">{p.sim ? "Try the simulation" : "See the internship"} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span></span></>;
            const look = "group flex w-full gap-5 py-6 text-left";
            return <li key={p.title} data-reveal="">{p.sim ? <button type="button" className={look} onClick={() => openSim(p.sim)}>{inside}</button> : <a className={look} href={p.href}>{inside}</a>}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}
