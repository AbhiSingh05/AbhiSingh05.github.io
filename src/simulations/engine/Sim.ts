import type { NodeLook, Painter, Point, Tone } from "./painter";

export interface LogLine { id: number; text: string; tone: "ok" | "bad" | "info" }

/** A simulation: a clock, timers that respect pausing, and a way to tell React that something changed. */
export abstract class Sim {
  clock = 0;
  log: LogLine[] = [];
  /** One sentence about what just happened. */
  says = "";
  private timers: { at: number; run: () => void }[] = [];
  private listeners = new Set<() => void>();
  private version = 0;
  private lines = 0;

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  emit() { this.version++; this.listeners.forEach((fn) => fn()); }

  after(seconds: number, run: () => void) { this.timers.push({ at: this.clock + seconds, run }); }
  note(text: string, tone: LogLine["tone"] = "info") { this.log = [{ id: ++this.lines, text, tone }, ...this.log].slice(0, 30); }

  tick(dt: number) {
    this.clock += dt;
    const due = this.timers.filter((t) => t.at <= this.clock);
    if (due.length) { this.timers = this.timers.filter((t) => t.at > this.clock); due.forEach((t) => t.run()); }
    this.step(dt);
  }
  /** Back to the beginning. Subclasses set their own state in `begin`. */
  reset() { this.clock = 0; this.timers = []; this.log = []; this.says = ""; this.begin(); this.emit(); }

  protected abstract begin(): void;
  protected abstract step(dt: number): void;
  abstract draw(p: Painter): void;
  /** Plays the simulation once by itself, for the card previews and the tour. */
  abstract demo(): void;
  /** Starts with one particular scene, for simulations that have several. */
  cue(_scene: string) {}
  /** Seconds until the demo may play again. */
  demoEvery = 8;
}

export interface GraphNode extends NodeLook { x: number; y: number; nx: number; ny: number }
export interface Packet {
  path: string[]; leg: number; t: number; speed: number; tone: Tone; label?: string;
  /** Called at every node after the first. Return false to stop there. */
  onHop?: (node: string, packet: Packet) => boolean | void;
}

/** Machines, cables and packets that travel along them. Positions are fractions of the stage: x, y wide and nx, ny narrow. */
export abstract class GraphSim extends Sim {
  nodes: Record<string, GraphNode> = {};
  links: { a: string; b: string; tone?: Tone; off?: boolean }[] = [];
  packets: Packet[] = [];

  send(path: string[], options: Partial<Pick<Packet, "speed" | "tone" | "label" | "onHop">> = {}) {
    this.packets.push({ path, leg: 0, t: 0, speed: 1.7, tone: "cyan", ...options });
  }
  protected step(dt: number) {
    for (const n of Object.values(this.nodes)) n.hot = Math.max(0, (n.hot ?? 0) - dt * 2);
    for (const p of [...this.packets]) {
      p.t += dt * p.speed;
      if (p.t < 1) continue;
      p.leg++; p.t = 0;
      const at = p.path[p.leg]; this.nodes[at].hot = 1;
      const go = p.onHop?.(at, p);
      if (go === false || p.leg >= p.path.length - 1) this.packets = this.packets.filter((q) => q !== p);
    }
  }
  at(p: Painter, id: string): Point { const n = this.nodes[id]; return p.narrow ? { x: n.nx * p.w, y: n.ny * p.h } : { x: n.x * p.w, y: n.y * p.h }; }
  /** Drawn between the cables and the packets. */
  protected under(_p: Painter) {}
  draw(p: Painter) {
    for (const l of this.links) p.cable(this.at(p, l.a), this.at(p, l.b), l.tone, l.off);
    this.under(p);
    for (const k of this.packets) {
      const a = this.at(p, k.path[k.leg]), b = this.at(p, k.path[k.leg + 1]), t = k.t < 0.5 ? 2 * k.t * k.t : 1 - (-2 * k.t + 2) ** 2 / 2;
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; p.bead(x, y, p.unit * 0.13 + 1.5, k.tone, Math.atan2(b.y - a.y, b.x - a.x));
      if (k.label && !p.preview) p.text(k.label, x, y - p.unit * 0.42, p.narrow ? 10 : 12, k.tone, { plate: true, mono: true });
    }
    for (const n of Object.entries(this.nodes).sort((a, b) => this.at(p, a[0]).y - this.at(p, b[0]).y)) { const at = this.at(p, n[0]); p.node(at.x, at.y, n[1]); }
  }
}
