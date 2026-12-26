import { Fragment } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { Bit } from "../components/Bit";
import { useShowcase } from "../context/Showcase";
import { ContactForm, formReady } from "../components/ContactForm";
import { links, person } from "../data/portfolio";

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Contact() {
  const { startTour } = useShowcase();
  const ways = [
    { icon: Mail, label: "Email", text: links.email, href: links.email && `mailto:${links.email}` },
    { icon: FaLinkedinIn, label: "LinkedIn", text: bare(links.linkedin), href: links.linkedin },
    { icon: FaGithub, label: "GitHub", text: bare(links.github), href: links.github },
    { icon: Phone, label: "Phone", text: links.phone, href: links.phone && `tel:${links.phone.replace(/\s/g, "")}` },
    { icon: FaInstagram, label: "Instagram", text: bare(links.instagram), href: links.instagram },
  ].filter((w) => w.href);
  return (
    <section id="contact" aria-labelledby="h-contact" className="border-y border-line bg-[color-mix(in_srgb,var(--violet)_13%,transparent)]">
      <div className="wrap block-y grid items-center gap-12 lg:grid-cols-2">
        <div data-tour="contact">
          <h2 id="h-contact" className="!text-[clamp(2.2rem,5vw,3.6rem)]">Let’s talk</h2>
          <p className="mt-4 max-w-xl text-lg">Have a role, a project or a question about something you saw here? I would like to hear about it.</p>
          <ul className="mt-8 grid max-w-xl divide-y divide-line border-y border-line">
            {ways.map(({ icon: Icon, label, text, href }) => <li key={label}><a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="group flex items-center gap-4 py-4 max-sm:gap-3 hover:text-cyan"><Icon size={20} className="shrink-0 text-cyan" aria-hidden="true" /><span className="w-24 shrink-0 text-muted max-sm:w-[4.5rem]">{label}</span><span className="min-w-0 font-semibold max-sm:text-[0.95rem] [overflow-wrap:break-word]">{text.split(/(?=[@/])/).map((part) => <Fragment key={part}><wbr />{part}</Fragment>)}</span></a></li>)}
            <li className="flex items-center gap-4 py-4 max-sm:gap-3"><MapPin size={20} className="shrink-0 text-cyan" aria-hidden="true" /><span className="w-24 shrink-0 text-muted max-sm:w-[4.5rem]">Location</span><span className="font-semibold">{person.location}</span></li>
          </ul>
        </div>
        {formReady ? <ContactForm /> : (
          <button type="button" onClick={startTour} className="group hidden justify-self-center text-center lg:block">
            <Bit face="happy" className="mx-auto w-56" /><span className="mt-3 block font-semibold group-hover:text-cyan">Missed something? Take the tour again.</span>
          </button>
        )}
      </div>
    </section>
  );
}
