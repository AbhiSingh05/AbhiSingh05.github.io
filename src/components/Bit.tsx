import { useEffect, useRef } from "react";

/** Bit, the guide: a small flying robot. The eyes follow the pointer. */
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
      <svg viewBox="0 0 160 184">
        <defs>
          <linearGradient id="bit-shell" x1=".15" y1="0" x2=".8" y2="1"><stop stopColor="#fbfbff" /><stop offset=".5" stopColor="#c3caf3" /><stop offset="1" stopColor="#5f6bb8" /></linearGradient>
          <linearGradient id="bit-side" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7d88d2" /><stop offset="1" stopColor="#252d6b" /></linearGradient>
          <linearGradient id="bit-glass" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#212a6c" /><stop offset=".55" stopColor="#070a22" /></linearGradient>
          <linearGradient id="bit-jet" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3fe9ff" stopOpacity=".9" /><stop offset="1" stopColor="#3fe9ff" stopOpacity="0" /></linearGradient>
        </defs>
        <g className="body">
          <path className="jet" d="M70 156h20l-10 26z" fill="url(#bit-jet)" />
          {/* arms, then the body in front of them */}
          <path d="M55 124q-20 0-25 17" fill="none" stroke="url(#bit-side)" strokeWidth="9" strokeLinecap="round" /><circle cx="29" cy="144" r="8" fill="url(#bit-shell)" />
          <g className="arm"><path d="M105 124q20 0 25 17" fill="none" stroke="url(#bit-side)" strokeWidth="9" strokeLinecap="round" /><circle cx="131" cy="144" r="8" fill="url(#bit-shell)" /></g>
          <path d="M68 108h24v10H68z" fill="#252d6b" />
          <path d="M52 124q0-10 10-10h36q10 0 10 10q0 26-22 34h-12q-22-8-22-34z" fill="url(#bit-shell)" />
          <path d="M73 128l-7 7l7 7M87 128l7 7l-7 7" fill="none" stroke="#2f3a86" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="80" cy="135" r="2.600" fill="#0a8fb0" />
          {/* ears and head */}
          <rect x="7" y="54" width="16" height="32" rx="8" fill="url(#bit-side)" /><rect x="137" y="54" width="16" height="32" rx="8" fill="url(#bit-side)" />
          <path d="M10 62v16M150 62v16" stroke="#3fe9ff" strokeWidth="3" strokeLinecap="round" />
          <path d="M80 30V17" stroke="#7d88d2" strokeWidth="5" strokeLinecap="round" /><path d="M80 3l8 8l-8 8l-8-8z" fill="#c6ff4a" />
          <rect x="16" y="27" width="128" height="86" rx="35" fill="url(#bit-shell)" />
          <rect x="27" y="39" width="106" height="62" rx="25" fill="url(#bit-glass)" stroke="#7f8dff" strokeOpacity=".7" strokeWidth="1.500" />
          <path d="M36 62q2-17 20-17h20L56 95q-20-1-20-19z" fill="#fff" opacity=".07" />
          <path d="M44 33q14-3 34-3" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
          <g className="pupils" fill="none" stroke="#3fe9ff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <g data-mood="calm"><g className="blink"><path d="M60 62v11M100 62v11" strokeWidth="12" /></g><path d="M74 87h12" strokeWidth="4" /></g>
            <g data-mood="happy"><path d="M50 71q9-14 18 0M92 71q9-14 18 0" /><path d="M70 83q10 9 20 0" strokeWidth="4.500" /></g>
            <g data-mood="asleep"><path d="M51 70h17M92 70h17" strokeWidth="5" /><path d="M75 87h10" strokeWidth="4" /></g>
          </g>
        </g>
      </svg>
    </span>
  );
}
