import { AnimatePresence, m } from "motion/react";
import { Building2, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { Lightbox } from "../components/Lightbox";
import { DraftTag, Heading, PhotoFrame } from "../components/ui";
import { isDraft, visible, visiblePhotos } from "../data/drafts";
import { jobs } from "../data/portfolio";
import type { Job } from "../data/types";

const month = (s: string, style: "long" | "short" = "long") => new Date(`${s}-01T00:00:00`).toLocaleDateString("en-US", { month: style, year: style === "long" ? "numeric" : undefined });
const span = (j: Job) => (j.start ? `${month(j.start)} – ${month(j.end)}${j.endNote ? ` (${j.endNote})` : ""}` : "Dates to confirm");

/** One cell for each month of the internship, filled up to today. */
function Months({ start, end }: { start: string; end: string }) {
  const months = useMemo(() => {
    const [y, mo] = start.split("-").map(Number), [y2, mo2] = end.split("-").map(Number);
    return Array.from({ length: (y2 - y) * 12 + mo2 - mo + 1 }, (_, i) => `${y + Math.floor((mo - 1 + i) / 12)}-${String(((mo - 1 + i) % 12) + 1).padStart(2, "0")}`);
  }, [start, end]);
  const d = new Date(), now = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return (
    <ol className="flex gap-1" aria-label="Internship timeline">
      {months.map((k) => <li key={k} aria-current={k === now ? "date" : undefined} className={`min-w-0 flex-1 text-center text-[.7rem] sm:text-sm ${k === now ? "font-bold text-ink" : "text-muted"}`}><i className={`mb-1.5 block h-2 rounded-full ${k < now ? "bg-cyan" : k === now ? "bg-lime shadow-[0_0_14px_var(--lime)]" : "bg-line"}`} />{month(k, "short")}</li>)}
    </ol>
  );
}

function JobCard({ job }: { job: Job }) {
  const [at, setAt] = useState(0), [photo, setPhoto] = useState<number | null>(null), duties = visible(job.duties), photos = visiblePhotos(job.photos), real = photos.filter((p) => p.src);
  return (
    <article data-tour={job.id} className={`glass p-5 sm:p-8 ${isDraft(job) ? "draft-box" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div><h3 className="!text-[1.5rem]">{job.role} {isDraft(job) && <DraftTag />}</h3><p className="font-semibold text-cyan">{job.org}</p></div>
        <p className="text-muted">{span(job)}</p>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-muted">
        {job.department && <span className="flex items-center gap-1.5"><Building2 size={16} aria-hidden="true" />{job.department}</span>}<span className="flex items-center gap-1.5"><MapPin size={16} aria-hidden="true" />{job.location}</span>
      </p>
      {job.programme && <p className="mt-1 text-muted">{job.programme}</p>}
      {job.start && <div className="mt-6"><Months start={job.start} end={job.end} /></div>}
      <div className="mt-7 grid gap-4 md:grid-cols-[15rem_1fr] md:gap-8">
        <div className="grid content-start gap-1.5" role="group" aria-label="Responsibilities">
          {duties.map((d, i) => <button key={d.title} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="rounded-lg border border-transparent px-3.5 py-2.5 text-left font-medium text-muted transition hover:text-cyan aria-pressed:border-cyan aria-pressed:bg-bg aria-pressed:text-ink">{d.title} {isDraft(d) && <DraftTag />}</button>)}
        </div>
        <div className="grid content-between gap-6 md:min-h-56 rounded-xl border border-line bg-bg p-5 sm:p-7">
          <div aria-live="polite" className="min-h-16"><AnimatePresence mode="wait"><m.p key={at} className="text-[clamp(1.2rem,2.2vw,1.55rem)] leading-snug font-semibold" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>{duties[at].text}</m.p></AnimatePresence></div>
          {job.tools.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Works with">{job.tools.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
        </div>
      </div>
      {photos.length > 0 && <div className="mt-5 grid gap-4 sm:grid-cols-2">{photos.map((p) => <PhotoFrame key={p.wanted ?? p.src} photo={p} onOpen={() => setPhoto(real.indexOf(p))} className="aspect-video" />)}</div>}
      <Lightbox photos={real} at={photo} onMove={setPhoto} />
    </article>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="h-exp" className="wrap block-y">
      <Heading id="h-exp">Professional experience</Heading>
      <div className="mt-8 grid gap-6">{visible(jobs).map((j) => <div key={j.id} data-reveal="" className="min-w-0"><JobCard job={j} /></div>)}</div>
    </section>
  );
}
