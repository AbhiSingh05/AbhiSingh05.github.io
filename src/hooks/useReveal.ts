import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Children marked with data-reveal rise into place, and data-draw lines grow, as they come into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const media = gsap.matchMedia(ref);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        // What is already on screen, or above it, is left alone.
        if (el.getBoundingClientRect().top < innerHeight) return;
        gsap.from(el, { y: 34, opacity: 0, duration: 0.75, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-draw]").forEach((el) => {
        gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 60%", scrub: 0.4 } });
      });
    });
    return () => media.revert();
  }, []);
  return ref;
}
