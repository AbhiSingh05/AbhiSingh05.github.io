import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { tourStops, type TourStop } from "../data/tour";
import type { SimId } from "../data/types";

interface Showcase {
  /** The simulation that is open in the dialog. */
  sim: SimId | null;
  /** Where the open simulation should begin, if it has several scenes. */
  scene: string | null;
  openSim: (id: SimId, scene?: string) => void;
  closeSim: () => void;
  tour: { stops: TourStop[]; at: number; paused: boolean } | null;
  startTour: () => void;
  goTo: (index: number) => void;
  setPaused: (paused: boolean) => void;
  exitTour: () => void;
}
const Context = createContext<Showcase | null>(null);

export function ShowcaseProvider({ children }: { children: ReactNode }) {
  const [sim, setSim] = useState<SimId | null>(null);
  const [scene, setScene] = useState<string | null>(null);
  const [tour, setTour] = useState<Showcase["tour"]>(null);
  const stopSim = tour?.stops[tour.at].sim ?? null;
  const touring = tour !== null;

  // During the tour, the current stop decides which simulation is open.
  useEffect(() => { if (touring) setSim(stopSim); }, [touring, stopSim]);

  const openSim = useCallback((id: SimId, from?: string) => { setTour(null); setScene(from ?? null); setSim(id); }, []);
  const closeSim = useCallback(() => { setTour(null); setSim(null); }, []);
  const startTour = useCallback(() => {
    const stops = tourStops.filter((s) => s.sim || document.querySelector(s.target));
    setTour({ stops, at: 0, paused: false });
  }, []);
  const goTo = useCallback((index: number) => setTour((t) => t && { ...t, at: Math.max(0, Math.min(t.stops.length - 1, index)) }), []);
  const setPaused = useCallback((paused: boolean) => setTour((t) => t && { ...t, paused }), []);

  const value = useMemo(
    () => ({ sim, scene, openSim, closeSim, tour, startTour, goTo, setPaused, exitTour: closeSim }),
    [sim, scene, openSim, closeSim, tour, startTour, goTo, setPaused],
  );
  return <Context value={value}>{children}</Context>;
}
export function useShowcase() {
  const value = useContext(Context);
  if (!value) throw new Error("useShowcase needs a ShowcaseProvider");
  return value;
}
