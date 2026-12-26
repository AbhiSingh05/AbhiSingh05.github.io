import { Award, Code2, Flag, Mic, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { Lightbox } from "../components/Lightbox";
import { Heading, PhotoFrame } from "../components/ui";
import { visible, visiblePhotos } from "../data/drafts";
import { achievements } from "../data/portfolio";

const ICONS = { flag: Flag, code: Code2, award: Award, mic: Mic, trophy: Trophy, users: Users };

export function Achievements() {
  const shown = visible(achievements), photos = shown.flatMap((a) => visible(a.images)).filter((p) => p.src), [at, setAt] = useState<number | null>(null);
  return (
    <section id="achievements" aria-labelledby="h-ach" className="wrap block-y">
      <Heading id="h-ach">Achievements and certifications</Heading>
      <ul className="mt-9 grid gap-5 md:grid-cols-2" data-tour="achievements">
        {shown.map((a) => {
          const Icon = ICONS[a.icon];
          return (
            <li key={a.id} data-reveal="" className="group glass flex md:last:odd:col-span-2 flex-col gap-5 p-5 transition-colors hover:border-edge sm:p-7">
              <div className="flex gap-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-edge bg-linear-to-br from-[#2b2478] to-[#0a3a55] text-[#c6ff4a] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"><Icon size={26} aria-hidden="true" /></span>
                <div><h3>{a.title}</h3><p className="mt-1.5 text-muted">{a.text}</p><p className="mt-2 text-sm font-semibold text-cyan">{a.kind}{a.date && `, ${a.date}`}</p></div>
              </div>
              {visiblePhotos(a.images).map((p) => <PhotoFrame key={p.wanted ?? p.src} photo={p} onOpen={() => setAt(photos.indexOf(p))} className="aspect-[16/9]" />)}
            </li>
          );
        })}
      </ul>
      <Lightbox photos={photos} at={at} onMove={setAt} />
    </section>
  );
}
