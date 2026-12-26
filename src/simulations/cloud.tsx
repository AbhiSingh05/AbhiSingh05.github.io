import { GraphSim } from "./engine/Sim";
import { Act, Controls, Log, Says, Slider, Stat, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

const SERVERS = ["a", "b", "c"] as const;
type ServerId = (typeof SERVERS)[number];
const SLOTS = 4, WORK = 0.9, CHECK = 1.6;

class Cloud extends GraphSim {
  rate = 5;
  served = 0;
  failed = 0;
  /** up: working. healthy: what the load balancer believes. */
  servers: Record<ServerId, { up: boolean; healthy: boolean; busy: number; handled: number }> = this.fresh();
  private due = 0;
  private turn = 0;
  private shown = 0;
  override demoEvery = 13;

  private fresh() { const s = () => ({ up: true, healthy: true, busy: 0, handled: 0 }); return { a: s(), b: s(), c: s() }; }
  protected begin() {
    this.nodes = {
      user: { kind: "globe", label: "Users", x: 0.1, y: 0.5, nx: 0.5, ny: 0.13 },
      lb: { kind: "cube", glyph: "split", tone: "violet", label: "Load balancer", x: 0.3, y: 0.5, nx: 0.5, ny: 0.34 },
      a: { kind: "server", label: "Server A", x: 0.68, y: 0.22, nx: 0.17, ny: 0.58 },
      b: { kind: "server", label: "Server B", x: 0.5, y: 0.5, nx: 0.5, ny: 0.58 },
      c: { kind: "server", label: "Server C", x: 0.68, y: 0.78, nx: 0.83, ny: 0.58 },
      db: { kind: "db", label: "Database", x: 0.89, y: 0.5, nx: 0.5, ny: 0.83 },
    };
    this.links = [{ a: "user", b: "lb" }, ...SERVERS.flatMap((s) => [{ a: "lb", b: s }, { a: s, b: "db" }])];
    this.packets = []; this.rate = 5; this.served = this.failed = this.due = this.turn = this.shown = 0; this.servers = this.fresh();
    this.says = "Three healthy servers share the traffic. Raise it, or fail a server.";
  }
  setRate(v: number) { this.rate = v; this.emit(); }
  toggle(id: ServerId) {
    const s = this.servers[id], name = id.toUpperCase(); s.up = !s.up;
    if (!s.up) { this.failed += s.busy; s.busy = 0; this.note(`Server ${name} stopped responding`, "bad"); this.says = `Server ${name} failed. The load balancer does not know yet.`; }
    else { this.note(`Server ${name} restarted`); this.says = `Server ${name} is starting. It gets traffic after the next health check.`; }
    this.after(CHECK, () => {
      if (s.healthy === s.up) return;
      s.healthy = s.up; const left = SERVERS.filter((k) => this.servers[k].healthy).length;
      this.note(`Health check: server ${name} ${s.up ? "passed, added back" : "failed, taken out"}`, s.up ? "ok" : "bad");
      this.says = s.up ? `Server ${name} is taking traffic again.` : left ? `The health check took server ${name} out. ${left} ${left === 1 ? "server carries" : "servers carry"} the load.` : "No healthy servers are left, so every request fails."; this.emit();
    });
    this.emit();
  }
  private lose(at: string) { this.failed++; this.send([at, ...(at === "lb" ? [] : ["lb"]), "user"], { tone: "red", speed: 2.4 }); }
  private arrive() {
    const pool = SERVERS.filter((k) => this.servers[k].healthy);
    if (!pool.length) { this.lose("lb"); return; }
    const id = pool[this.turn++ % pool.length], s = this.servers[id];
    this.send(["lb", id], { speed: 2, onHop: () => {
      if (!s.up) { this.lose(id); return; }
      if (s.busy >= SLOTS) { this.lose(id); return; }
      s.busy++;
      this.send([id, "db", id], { speed: 2 * (0.9 / WORK), tone: "violet", onHop: (at) => {
        if (at !== id || !s.up) return;
        s.busy = Math.max(0, s.busy - 1); s.handled++; this.served++; this.send([id, "lb", "user"], { tone: "lime", speed: 2.2 });
      } });
    } });
  }
  protected override step(dt: number) {
    super.step(dt);
    this.due += dt * this.rate;
    while (this.due >= 1) { this.due--; this.send(["user", "lb"], { speed: 1.9, onHop: () => this.arrive() }); }
    for (const id of SERVERS) {
      const s = this.servers[id], n = this.nodes[id], full = s.busy / SLOTS;
      n.level = full; n.down = !s.up; n.ghost = s.up && !s.healthy; n.sub = !s.up ? "Down" : !s.healthy ? "Starting" : `${s.busy} of ${SLOTS} busy`; n.subTone = !s.up ? "red" : full >= 1 ? "amber" : "cyan";
    }
    if (this.clock - this.shown > 0.25) { this.shown = this.clock; this.emit(); }
  }
  demo() { this.setRate(6); this.after(3, () => { if (this.servers.b.up) this.toggle("b"); }); this.after(9, () => { if (!this.servers.b.up) this.toggle("b"); }); }
}

export default defineSim(() => new Cloud(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Slider label="Requests per second" value={sim.rate} min={1} max={16} onChange={(v) => sim.setRate(v)} />
        {SERVERS.map((id) => <Act key={id} onClick={() => sim.toggle(id)}>{sim.servers[id].up ? "Fail" : "Restore"} server {id.toUpperCase()}</Act>)}
      </Controls>
      <Says sim={sim} />
      <Controls>
        <Stat value={sim.served} label="served" /><Stat value={sim.failed} label="failed" tone="text-warn" />
        {SERVERS.map((id) => <Stat key={id} value={sim.servers[id].handled} label={`by server ${id.toUpperCase()}`} tone="text-ink" />)}
      </Controls>
      <Log sim={sim} title="Events" />
    </>
  );
});
