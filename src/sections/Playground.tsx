import { ArrowRight } from "lucide-react";
import { SimPreview } from "../components/SimPreview";
import { Heading } from "../components/ui";
import { useShowcase } from "../context/Showcase";
import { playground, simById } from "../data/simulations";

export function Playground() {
  const { openSim } = useShowcase();
  return (
    <section id="playground" aria-labelledby="h-play" className="wrap block-y">
      <Heading id="h-play" note={`${playground.flatMap((g) => g.ids).length} working simulations. Each one runs in your browser on made-up data, and nothing is sent anywhere. Open one, press things, break something.`}>Technical playground</Heading>
      <div data-tour="playground">
        {playground.map((g) => (
          <div key={g.title} className="mt-12">
            <h3 className="!text-[1.45rem]">{g.title}</h3><p className="text-muted">{g.note}</p>
            <ul className={`mt-5 grid gap-5 sm:grid-cols-2 ${g.ids.length % 4 ? "lg:grid-cols-3 xl:grid-cols-5" : "xl:grid-cols-4"}`}>
              {g.ids.map(simById).map((s) => (
                <li key={s.id} data-reveal="" className="group glass relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:border-cyan hover:shadow-[0_18px_50px_rgb(63_90_255/.28)]">
                  <SimPreview id={s.id} className="aspect-[3/2] border-b border-line" />
                  <div className="flex flex-1 flex-col p-5">
                    <h4 className="text-[1.15rem] leading-snug font-[680] [font-stretch:112%]">{s.title}</h4><p className="mt-1.5 mb-4 flex-1 text-muted">{s.card}</p>
                    {/* the button covers the whole card */}
                    <button type="button" onClick={() => openSim(s.id)} className="inline-flex items-center gap-1.5 self-start font-semibold text-cyan after:absolute after:inset-0 after:rounded-xl after:content-['']">Open<span className="sr-only"> simulation: {s.title}</span> <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
