import { m } from "motion/react";
import { ArrowDown, Download, Mail, Play } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { Bit } from "../components/Bit";
import { Button } from "../components/ui";
import { usePreferences } from "../context/Preferences";
import { useShowcase } from "../context/Showcase";
import { asset } from "../data/drafts";
import { links, person } from "../data/portfolio";

const HeroGlobe = lazy(() => import("../components/HeroGlobe"));

/** Types each role, waits, deletes it and moves on. */
function Roles() {
  const { still } = usePreferences(), [at, setAt] = useState(0), [shown, setShown] = useState(person.roles[0].length), [back, setBack] = useState(false);
  const role = person.roles[at];
  useEffect(() => {
    if (still) return;
    const wait = !back && shown === role.length ? 2200 : back ? 28 : 55;
    const t = setTimeout(() => {
      if (!back && shown === role.length) setBack(true);
      else if (back && shown === 0) { setBack(false); setAt((at + 1) % person.roles.length); }
      else setShown(shown + (back ? -1 : 1));
    }, wait);
    return () => clearTimeout(t);
  }, [still, back, shown, role, at]);
  return <><span className="sr-only">{person.roles.join(", ")}</span><span aria-hidden="true">{still ? role : role.slice(0, shown)}<i className="cursor ml-0.5 inline-block h-[1.05em] w-[.5ch] translate-y-[.16em] bg-lime" /></span></>;
}

export function Hero({ started }: { started: boolean }) {
  const { startTour } = useShowcase(), { reduced } = usePreferences(), [globe, setGlobe] = useState(false);
  // The 3D scene waits until the text is on screen.
  useEffect(() => { if (!started) return; const t = setTimeout(() => setGlobe(true), 250); return () => clearTimeout(t); }, [started]);
  const rise = (i: number) => (reduced ? {} : { initial: { opacity: 0, y: 26 }, animate: started ? { opacity: 1, y: 0 } : undefined, transition: { duration: 0.65, delay: 0.1 + i * 0.08, ease: [0.2, 0.7, 0.2, 1] as const } });
  return (
    <section id="top" className="relative overflow-x-clip pt-[clamp(2.5rem,8vh,6rem)] pb-[clamp(2.5rem,6vh,4rem)]">
      <div className="wrap grid items-center gap-x-10 gap-y-12 lg:grid-cols-[1.12fr_1fr]">
        <div data-tour="intro">
          <h1 className="text-[clamp(2.7rem,6.3vw,5.1rem)] leading-[1] font-extrabold tracking-[-.02em]" aria-label={person.name}>
            {[person.first, person.last].map((line, i) => <span key={line} aria-hidden="true" className="block overflow-hidden pb-[.09em]"><m.span className="block" {...(reduced ? {} : { initial: { y: "105%" }, animate: started ? { y: 0 } : undefined, transition: { duration: 0.8, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] as const } })}>{line}</m.span></span>)}
          </h1>
          <m.p {...rise(2)} className="mt-4 min-h-[1.5em] text-[clamp(1.2rem,2.2vw,1.65rem)] font-bold text-cyan [font-stretch:112%]"><Roles /></m.p>
          <m.p {...rise(3)} className="mt-3 max-w-[35rem] text-[clamp(1.08rem,1.5vw,1.25rem)] leading-relaxed">{person.lead} Currently {person.current.replace("IT Intern", "an IT Intern")}.</m.p>
          <m.div {...rise(4)} className="mt-7 flex flex-wrap gap-3">
            <Button main magnetic href="#projects">View projects <ArrowDown size={17} /></Button>
            <Button magnetic onClick={startTour}><Play size={16} /> Start portfolio tour</Button>
            {links.resume && <Button magnetic href={asset(links.resume)} download><Download size={17} /> Download resume</Button>}
            <Button magnetic href="#contact"><Mail size={17} /> Contact me</Button>
          </m.div>
          <m.div {...rise(5)} className="mt-5 flex gap-3">
            <a className="icon-btn" href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub size={19} /></a>
            {links.linkedin && <a className="icon-btn" href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn size={18} /></a>}
          </m.div>
        </div>
        <m.div {...rise(3)} className="relative mx-auto aspect-square w-full max-w-[31rem] lg:-mr-6 lg:w-[calc(100%+1.5rem)]">
          <Suspense fallback={null}>{globe && <HeroGlobe />}</Suspense>
          <div className="pointer-events-none absolute inset-0 m-auto size-[43%]">
            <span className="absolute -inset-2.5 rounded-full bg-[conic-gradient(from_210deg,var(--cyan),var(--violet),var(--lime),var(--cyan))] opacity-90" />
            <img src={asset(person.photo.small)} srcSet={`${asset(person.photo.small)} 320w, ${asset(person.photo.large)} 580w`} sizes="(min-width: 64rem) 14rem, 40vw" width={580} height={580} alt={person.photo.alt} fetchPriority="high" className="relative size-full rounded-full border-4 border-bg object-cover" />
          </div>
          <button type="button" onClick={startTour} aria-label="Start the portfolio tour" className="group absolute right-0 -bottom-2 flex items-end gap-1 text-left sm:right-1">
            <span className="invite mb-7 rounded-xl border border-edge bg-raised px-3.5 py-2 leading-snug group-hover:border-cyan"><b className="block font-semibold">Hi, I’m Bit.</b><span className="text-[.95rem]">Want a tour?</span></span>
            <Bit face="happy" waving className="w-20 sm:w-26" />
          </button>
        </m.div>
      </div>
      <m.dl {...rise(6)} className="wrap mt-[clamp(2.5rem,6vh,4rem)] grid gap-x-10 gap-y-4 border-t border-line pt-5 sm:grid-cols-3">
        {[["Focus", person.focus], ["Now", person.current], ["Based in", person.location]].map(([t, d]) => <div key={t}><dt className="text-muted">{t}</dt><dd className="font-semibold">{d}</dd></div>)}
      </m.dl>
    </section>
  );
}
