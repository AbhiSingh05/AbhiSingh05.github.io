import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

interface Props {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
  /** False while the tour drives the dialog: its own controls sit outside and must stay reachable. */
  modal?: boolean;
  marker?: Record<`data-${string}`, string>;
}
export function Modal(props: Props) {
  return createPortal(<AnimatePresence>{props.open && <Panel key="panel" {...props} />}</AnimatePresence>, document.body);
}

function Panel({ onClose, labelledBy, children, className = "", modal = true, marker }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    if (!modal) return;
    const before = document.activeElement as HTMLElement | null, root = document.getElementById("root")!;
    root.inert = true;
    document.documentElement.style.overflow = "hidden";
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close.current(); return; }
      if (e.key !== "Tab" || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      const first = all[0], last = all.at(-1), now = document.activeElement;
      if (e.shiftKey && (now === first || now === box.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && now === last) { e.preventDefault(); first?.focus(); }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      root.inert = false;
      document.documentElement.style.overflow = "";
      before?.focus({ preventScroll: true });
    };
  }, [modal]);

  return (
    <m.div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[rgb(3_5_18/.78)] backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      onMouseDown={(e) => { if (modal && e.target === e.currentTarget) onClose(); }}>
      <m.div ref={box} role="dialog" aria-modal={modal} aria-labelledby={labelledBy} tabIndex={-1} {...marker}
        className={`relative mx-auto my-[max(1rem,4vh)] w-[min(64rem,100%-1.5rem)] rounded-2xl border border-edge bg-raised p-4 shadow-[0_0_90px_rgb(92_78_255/.35)] outline-none sm:p-7 ${className}`}
        initial={{ y: 26, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, scale: 0.98 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
        {children}
      </m.div>
    </m.div>
  );
}
