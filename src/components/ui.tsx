import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { usePreferences } from "../context/Preferences";
import { asset, isDraft } from "../data/drafts";
import type { Draftable, Photo } from "../data/types";

type Look = { main?: boolean; magnetic?: boolean };
type Props = Look & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

/** A link or a button that looks the same. Magnetic ones lean towards the pointer. */
export function Button({ main, magnetic, className = "", ...rest }: Props) {
  const { still } = usePreferences();
  const ref = useRef<HTMLElement>(null);
  const pull = {
    onPointerMove: (e: PointerEvent) => {
      if (!magnetic || still || e.pointerType !== "mouse" || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.24}px)`;
    },
    onPointerLeave: () => { if (ref.current) ref.current.style.transform = ""; },
  };
  const look = `btn ${main ? "btn-main" : ""} ${magnetic ? "[transition:transform_.25s_ease-out,background-color_.2s,box-shadow_.25s,border-color_.2s,color_.2s]" : ""} ${className}`;
  if (rest.href !== undefined) {
    const away = /^https?:/.test(rest.href);
    return <a ref={ref as never} className={look} {...pull} {...(away && { target: "_blank", rel: "noopener noreferrer" })} {...rest} />;
  }
  return <button ref={ref as never} type="button" className={look} {...pull} {...rest} />;
}

export const DraftTag = ({ of }: { of?: Draftable }) => (of && !isDraft(of) ? null : <span className="draft-tag">DRAFT</span>);

export const Heading = ({ id, children, note }: { id: string; children: ReactNode; note?: ReactNode }) => (
  <div data-reveal="">
    <h2 id={id}>{children}</h2>
    {note && <p className="mt-3 max-w-2xl text-muted">{note}</p>}
  </div>
);

/** A photo, or in draft mode a labelled space for one. */
export function PhotoFrame({ photo, onOpen, className = "" }: { photo: Photo; onOpen?: () => void; className?: string }) {
  if (!photo.src)
    return (
      <div className={`draft-box grid min-h-36 place-content-center gap-1 rounded-xl border bg-glass p-4 text-center text-sm text-muted ${className}`}>
        <span><DraftTag /></span><b className="font-semibold text-ink">{photo.wanted ?? photo.alt}</b><span>Photo placeholder</span>
      </div>
    );
  const image = <img src={asset(photo.src)} alt={photo.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />;
  if (!onOpen) return <div className={`group overflow-hidden rounded-xl border border-line ${className}`}>{image}</div>;
  return (
    <button type="button" onClick={onOpen} aria-label={`View full screen: ${photo.alt}`} className={`group block overflow-hidden rounded-xl border border-line hover:border-cyan ${className}`}>{image}</button>
  );
}
