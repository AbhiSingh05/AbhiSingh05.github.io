import { useEffect, useState } from "react";

/** The id of the section that crosses the middle of the screen. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  const key = ids.join();
  useEffect(() => {
    const watcher = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const id of key.split(",")) { const el = document.getElementById(id); if (el) watcher.observe(el); }
    return () => watcher.disconnect();
  }, [key]);
  return active;
}
