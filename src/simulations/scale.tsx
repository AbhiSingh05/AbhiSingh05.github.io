import { GraphSim } from "./engine/Sim";
import { Controls, Says, Slider, Stat, Toggle, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

const LOADS = [100, 1_000, 10_000, 100_000], comma = (n: number) => Math.round(n).toLocaleString("en-IN");
type Part = "lb" | "cache" | "queue" | "replicas";
const PARTS: { id: Part; name: string }[] = [{ id: "lb", name: "Load balancer" }, { id: "cache", name: "Cache" }, { id: "queue", name: "Queue" }, { id: "replicas", name: "Read replicas" }];

/** Rounded, made-up capacities: a server takes 800 requests a second, the database 1,500 questions. */
class Scale extends GraphSim {
  load = 0;
  has: Record<Part, boolean> = { lb: false, cache: false, queue: false, replicas: false };
  servers = 1;
  use = { server: 0, db: 0 };
  served = 1;
  private nextPacket = 0;
  override demoEvery = 15;

  protected begin() {
    this.nodes = {
      users: { kind: "globe", label: "Visitors", x: 0.08, y: 0.53, nx: 0.18, ny: 0.14 },
      lb: { kind: "cube", glyph: "split", label: "Load balancer", x: 0.28, y: 0.53, nx: 0.5, ny: 0.14 },
      server: { kind: "server", label: "Server", x: 0.5, y: 0.53, nx: 0.5, ny: 0.45 },
      cache: { kind: "cube", glyph: "rocket", label: "Cache", x: 0.6, y: 0.2, nx: 0.83, ny: 0.45 },
      db: { kind: "db", label: "Database", x: 0.71, y: 0.53, nx: 0.5, ny: 0.78 },
      queue: { kind: "cube", glyph: "box", label: "Queue", x: 0.6, y: 0.83, nx: 0.18, ny: 0.45 },
      replicas: { kind: "db", label: "Replicas", x: 0.91, y: 0.53, nx: 0.83, ny: 0.78 },
    };
    this.packets = []; this.load = 0; this.has = { lb: false, cache: false, queue: false, replicas: false }; this.nextPacket = 0; this.solve();
  }
  set(load: number) { this.load = load; this.solve(); }
  toggle(part: Part, on: boolean) { this.has[part] = on; this.solve(); }
  private solve() {
    const h = this.has, asked = LOADS[this.load];
    this.servers = h.lb ? Math.max(1, Math.ceil(asked / 600)) : 1;
    const capacity = this.servers * 800, through = Math.min(asked, capacity);
    // Nine of ten questions only read. The cache answers most of them, replicas share the rest, and the queue spreads out the writes.
    const reads = through * 0.9 * (h.cache ? 0.05 : 1), writes = through * 0.1 * (h.queue ? 0.1 : 1), onMain = writes + (h.replicas ? reads * 0.1 : reads);
    this.use = { server: asked / capacity, db: onMain / 1500 }; this.served = (through / asked) * Math.min(1, 1 / this.use.db);
    const n = this.nodes, pc = (v: number) => `${comma(Math.min(999, v * 100))}% busy`;
    for (const { id } of PARTS) n[id].ghost = !h[id];
    n.server.label = this.servers === 1 ? "1 server" : `${comma(this.servers)} servers`;
    for (const [id, v] of [["server", this.use.server], ["db", this.use.db]] as const) Object.assign(n[id], { level: Math.min(1, v), down: v > 1, sub: pc(v), subTone: v > 1 ? "red" : v > 0.75 ? "amber" : "cyan" });
    this.links = [{ a: "users", b: "lb", off: false }, { a: "lb", b: "server", off: false }, { a: "server", b: "db" }, { a: "server", b: "cache", off: !h.cache }, { a: "server", b: "queue", off: !h.queue }, { a: "queue", b: "db", off: !h.queue }, { a: "db", b: "replicas", off: !h.replicas }];
    const idle = PARTS.filter((x) => h[x.id]).length;
    this.says = this.use.server > 1 ? "One server cannot take this. Several, behind a load balancer, could."
      : this.use.db > 1 ? (!h.cache ? "The servers are fine, but the database is asked the same things again and again. A cache would help." : !h.queue ? "Reading is solved. Now every write arrives at once, and a queue could spread them out." : "Nearly there. Read replicas would take the remaining questions off the main database.")
      : this.load === 0 && idle ? "It works, but one server was enough for this. Every extra part costs money and can fail."
      : this.load === 0 ? "One server and one database are plenty. Raise the load." : "Everything has room to spare again.";
    this.emit();
  }
  protected override step(dt: number) {
    super.step(dt); if (this.clock < this.nextPacket) return;
    this.nextPacket = this.clock + [0.9, 0.45, 0.24, 0.13][this.load]; const h = this.has, r = Math.random(), lost = Math.random() > this.served;
    const end = this.use.server > 1 && lost ? [] : h.cache && r < 0.6 ? ["cache"] : h.queue && r > 0.85 ? ["queue", "db"] : h.replicas && r < 0.8 ? ["db", "replicas"] : ["db"];
    this.send(["users", "lb", "server", ...end], { tone: lost ? "red" : "cyan", speed: 2.2 });
  }
  demo() { const go = (t: number, run: () => void) => this.after(t, run); go(1, () => this.set(1)); go(3, () => this.toggle("lb", true)); go(5, () => this.set(2)); go(7, () => this.toggle("cache", true)); go(9, () => this.set(3)); go(10.5, () => this.toggle("queue", true)); go(12, () => this.toggle("replicas", true)); }
}

export default defineSim(() => new Scale(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Slider label="Requests per second" value={sim.load} min={0} max={3} shown={comma(LOADS[sim.load])} onChange={(v) => sim.set(v)} />
        <Stat value={`${Math.floor(sim.served * 100)}%`} label="answered" tone={sim.served < 1 ? "text-warn" : "text-cyan"} />
      </Controls>
      <Controls>{PARTS.map((x) => <Toggle key={x.id} label={x.name} on={sim.has[x.id]} onChange={(on) => sim.toggle(x.id, on)} />)}</Controls>
      <Says sim={sim} />
    </>
  );
});
