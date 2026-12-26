import { AnimatePresence, m } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { asset } from "../data/drafts";
import type { Photo } from "../data/types";
import { Modal } from "./Modal";

interface Props { photos: Photo[]; at: number | null; onMove: (at: number | null) => void }

/** Full screen viewer: arrow keys, buttons or a swipe move between pictures. */
export function Lightbox({ photos, at, onMove }: Props) {
  const photo = at === null ? undefined : photos[at];
  const from = useRef(0);
  const step = (by: number) => at !== null && onMove((at + by + photos.length) % photos.length);
  useEffect(() => {
    if (at === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  return (
    <Modal open={!!photo} onClose={() => onMove(null)} labelledBy="photo-title" className="!w-[min(80rem,100%-1rem)]">
      {photo && at !== null && (
        <>
          <div className="mb-4 flex items-center gap-3">
            <p id="photo-title" className="mr-auto font-semibold">{photo.caption ?? photo.alt}</p>
            <span className="text-sm text-muted tabular-nums">{at + 1} of {photos.length}</span>
            <button type="button" className="icon-btn" onClick={() => onMove(null)} aria-label="Close"><X size={18} /></button>
          </div>
          <div className="relative grid h-[72vh] touch-pan-y place-items-center overflow-hidden rounded-lg bg-bg"
            onTouchStart={(e) => { from.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const by = e.changedTouches[0].clientX - from.current; if (photos.length > 1 && Math.abs(by) > 60) step(by < 0 ? 1 : -1); }}>
            <AnimatePresence mode="wait">
              <m.img key={photo.src} src={asset(photo.src)} alt={photo.alt} className="max-h-[72vh] max-w-full touch-pan-y object-contain" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} />
            </AnimatePresence>
            {photos.length > 1 && (
              <>
                <button type="button" className="icon-btn absolute left-3 bg-raised" onClick={() => step(-1)} aria-label="Previous picture"><ChevronLeft size={20} /></button>
                <button type="button" className="icon-btn absolute right-3 bg-raised" onClick={() => step(1)} aria-label="Next picture"><ChevronRight size={20} /></button>
              </>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
