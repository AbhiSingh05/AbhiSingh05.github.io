import { Heading } from "../components/ui";
import { education } from "../data/portfolio";

export function Education() {
  return (
    <section id="education" aria-labelledby="h-edu" className="wrap block-y">
      <Heading id="h-edu">Education</Heading>
      <ol className="relative mt-10 grid gap-12" data-tour="education">
        <i data-draw="" aria-hidden="true" className="absolute top-2 bottom-2 left-[.4rem] w-0.5 bg-linear-to-b from-cyan via-violet to-lime md:left-[13.4rem]" />
        {education.map((e) => (
          <li key={e.title} data-reveal="" className="relative grid gap-x-16 pl-9 md:grid-cols-[11.5rem_1fr] md:pl-0">
            <i aria-hidden="true" className={`absolute top-1.5 left-0 size-3.5 rounded-full border-2 md:left-[13rem] ${e.now ? "border-lime bg-lime shadow-[0_0_18px_var(--lime)]" : "border-cyan bg-bg"}`} />
            <p className="font-semibold text-muted md:text-right">{e.when}</p>
            <div><h3 className="!text-[1.35rem]">{e.title}</h3><p className="mt-1 font-semibold text-cyan">{e.place}</p>{e.board && <p>{e.board}</p>}<p className="text-muted">{e.location}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
