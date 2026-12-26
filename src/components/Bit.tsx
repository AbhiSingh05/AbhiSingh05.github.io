import { useEffect, useRef } from "react";

/** Bit, the guide: a small flying terminal. The eyes follow the pointer. */
export function Bit({ face = "calm", waving = false, className = "" }: { face?: "calm" | "happy" | "asleep"; waving?: boolean; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const look = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = host.current;
        if (!el) return;
        const r = el.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, far = Math.max(140, Math.hypot(dx, dy));
        el.style.setProperty("--ex", `${(dx / far) * 6}px`); el.style.setProperty("--ey", `${(dy / far) * 5}px`);
      });
    };
    addEventListener("pointermove", look, { passive: true });
    return () => { removeEventListener("pointermove", look); cancelAnimationFrame(frame); };
  }, []);
  return (
    <span ref={host} className={`bit block ${waving ? "waving" : ""} ${className}`} data-face={face} aria-hidden="true">
      <svg viewBox="0 0 150 158">
        <defs>
          <linearGradient id="bit-shell" x1=".1" y1="0" x2=".8" y2="1"><stop stopColor="#f4f5ff" /><stop offset=".45" stopColor="#aeb7ea" /><stop offset="1" stopColor="#47529c" /></linearGradient>
          <linearGradient id="bit-side" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#6974bd" /><stop offset="1" stopColor="#1b2256" /></linearGradient>
          <linearGradient id="bit-glass" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#1d2560" /><stop offset=".5" stopColor="#070a22" /></linearGradient>
          <linearGradient id="bit-jet" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3fe9ff" /><stop offset="1" stopColor="#3fe9ff" stopOpacity="0" /></linearGradient>
        </defs>
        <g className="body">
          <path className="jet" d="M58 124h10l-5 24zM84 124h10l-5 24z" fill="url(#bit-jet)" />
          <path d="M34 98q-14 4-15 17" fill="none" stroke="#6974bd" strokeWidth="8" strokeLinecap="round" /><circle cx="19" cy="117" r="6.500" fill="#dfe3ff" />
          <g className="arm"><path d="M118 98q14 4 15 17" fill="none" stroke="#6974bd" strokeWidth="8" strokeLinecap="round" /><circle cx="133" cy="117" r="6.500" fill="#dfe3ff" /></g>
          {/* a monitor with some depth: back, then front */}
          <path d="M40 18h80a10 10 0 0 1 10 10v66l-14 14V32L36 28z" fill="url(#bit-side)" />
          <rect x="22" y="26" width="98" height="88" rx="16" fill="url(#bit-shell)" />
          <rect x="30" y="34" width="82" height="64" rx="10" fill="url(#bit-glass)" stroke="#7f8dff" strokeOpacity=".6" />
          <path d="M34 48q0-10 10-10h30L40 84q-6 0-6-8z" fill="#fff" opacity=".07" />
          <circle cx="104" cy="106" r="3" fill="#c6ff4a" /><path d="M36 106h22" stroke="#47529c" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 114h48l-6 12H58z" fill="url(#bit-side)" />
          {/* antenna: two brackets */}
          <path d="M62 20l-8-8 8-8M88 4l8 8-8 8" fill="none" stroke="#c6ff4a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <g className="pupils" fill="none" stroke="#3fe9ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <g data-mood="calm"><g className="blink"><path d="M54 54v14M88 54v14" strokeWidth="9" /></g><path d="M64 82h9" strokeWidth="4" /><path className="cursor" d="M78 82h4" stroke="#c6ff4a" strokeWidth="4" /></g>
            <g data-mood="happy"><path d="M46 66q8-12 16 0M80 66q8-12 16 0" /><path d="M62 80q9 8 18 0" strokeWidth="4" /></g>
            <g data-mood="asleep"><path d="M46 62h16M80 62h16" strokeWidth="4" /><path className="cursor" d="M69 82h5" stroke="#c6ff4a" strokeWidth="4" /></g>
          </g>
        </g>
      </svg>
    </span>
  );
}
