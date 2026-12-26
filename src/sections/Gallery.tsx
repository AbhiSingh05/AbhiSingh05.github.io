import { useState } from "react";
import { Lightbox } from "../components/Lightbox";
import { Heading, PhotoFrame } from "../components/ui";
import { visiblePhotos } from "../data/drafts";
import { gallery } from "../data/portfolio";

export function Gallery() {
  const photos = visiblePhotos(gallery), real = photos.filter((p) => p.src), [at, setAt] = useState<number | null>(null);
  if (!photos.length) return null;
  return (
    <section id="gallery" aria-labelledby="h-gal" className="wrap block-y">
      <Heading id="h-gal">Photo gallery</Heading>
      <ul className="mt-9 grid auto-rows-[13rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map((p) => <li key={p.wanted ?? p.src} data-reveal=""><PhotoFrame photo={p} onOpen={() => setAt(real.indexOf(p))} className="size-full" /></li>)}
      </ul>
      <Lightbox photos={real} at={at} onMove={setAt} />
    </section>
  );
}
