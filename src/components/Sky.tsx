import { useEffect, useRef } from "react";

export function Sky() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; el.classList.add("near"); el.style.setProperty("--mx", `${e.clientX}px`); el.style.setProperty("--my", `${e.clientY}px`); });
    };
    const leave = () => el.classList.remove("near");
    addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, []);
  return <div ref={ref} className="sky" aria-hidden="true"><i /><i /><i /><i /><div className="grid-lines" /><div className="grid-near" /></div>;
}
