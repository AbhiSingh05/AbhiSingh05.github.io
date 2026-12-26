import { GraphSim } from "./engine/Sim";
import { Act, Controls, Says, Slider, Stat, Toggle, useSim } from "./engine/controls";
import type { Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const MAX = 6, TAKES = 1.6;

class Queue extends GraphSim {
  workers = 2;
  auto = false;
  waiting = 0;
  done = 0;
  busyHour = 0;
  private free: number[] = [];
  private nextJob = 0;
  private nextLook = 0;
  override demoEvery = 14;

  protected begin() {
    this.nodes = {
      app: { kind: "screen", label: "App", x: 0.09, y: 0.53, nx: 0.2, ny: 0.22 },
      queue: { kind: "cube", glyph: "box", tone: "violet", label: "Queue", x: 0.33, y: 0.53, nx: 0.7, ny: 0.22 },
      done: { kind: "db", tone: "lime", label: "Finished", x: 0.91, y: 0.53, nx: 0.5, ny: 0.84 },
    };
    for (let i = 0; i < MAX; i++) this.nodes[`w${i}`] = { kind: "cube", glyph: "hammer", label: `Worker ${i + 1}`, x: i % 2 ? 0.71 : 0.56, y: 0.2 + Math.floor(i / 2) * 0.325, nx: 0.18 + (i % 3) * 0.32, ny: i < 3 ? 0.45 : 0.65 };
    this.packets = []; this.workers = 2; this.auto = false; this.waiting = this.done = this.busyHour = 0; this.free = Array(MAX).fill(0); this.nextJob = 0; this.nextLook = 0; this.apply(); this.says = "Two workers keep up. Try a busy hour.";
  }
  private apply() { this.links = [{ a: "app", b: "queue" }]; for (let i = 0; i < MAX; i++) { const off = i >= this.workers; this.nodes[`w${i}`].ghost = off; this.links.push({ a: "queue", b: `w${i}`, off }, { a: `w${i}`, b: "done", off }); } }
  setWorkers(n: number) { this.workers = n; this.apply(); this.emit(); }
  setAuto(auto: boolean) { this.auto = auto; this.says = auto ? "Workers now join when the queue grows and leave when it is short." : "The number of workers is yours to choose."; this.emit(); }
  busy() { this.busyHour = this.clock + 6; this.says = "Everybody orders at once. The app answers straight away, and the work waits its turn."; this.emit(); }
  protected override step(dt: number) {
    super.step(dt); const rush = this.clock < this.busyHour;
    if (this.clock >= this.nextJob) { this.nextJob = this.clock + (rush ? 0.2 : 1); this.send(["app", "queue"], { speed: 2.4, onHop: () => { this.waiting++; this.emit(); } }); }
    for (let i = 0; i < MAX; i++) {
      const id = `w${i}`, left = this.free[i] - this.clock; this.nodes[id].progress = left > 0 && left < TAKES ? 1 - left / TAKES : undefined;
      if (i >= this.workers || left > 0 || this.waiting < 1) continue;
      this.waiting--; this.free[i] = this.clock + TAKES + 0.5; this.emit();
      this.send(["queue", id], { speed: 2, tone: "violet", onHop: () => this.after(TAKES, () => this.send([id, "done"], { tone: "lime", speed: 2, onHop: () => { this.done++; this.emit(); } })) });
    }
    if (this.auto && this.clock >= this.nextLook) {
      this.nextLook = this.clock + 1.2;
      if (this.waiting > this.workers && this.workers < MAX) { this.setWorkers(this.workers + 1); this.says = `${this.waiting} jobs are waiting, so worker ${this.workers} joins.`; this.emit(); }
      else if (this.waiting === 0 && !rush && this.workers > 2) { this.setWorkers(this.workers - 1); this.says = "The queue is empty, so one worker leaves."; this.emit(); }
    }
    Object.assign(this.nodes.queue, { sub: `${this.waiting} waiting`, subTone: this.waiting > 12 ? "amber" : "cyan" }); this.nodes.done.sub = `${this.done} done`;
  }
  protected override under(p: Painter) {
    const q = this.at(p, "queue"), u = p.unit; for (let i = 0; i < Math.min(24, this.waiting); i++) p.bead(q.x + (Math.floor(i / 3) - 3.5) * u * 0.34, q.y - u * (p.narrow ? 1.9 : 1.75) - (i % 3) * u * 0.34, u * 0.1 + 1, "amber");
  }
  demo() { this.setAuto(true); this.after(1, () => this.busy()); }
}

export default defineSim(() => new Queue(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Act main onClick={() => sim.busy()}>Busy hour</Act>
        <Slider label="Workers" value={sim.workers} min={1} max={MAX} onChange={(v) => sim.setWorkers(v)} />
        <Toggle label="Scale by itself" on={sim.auto} onChange={(on) => sim.setAuto(on)} />
        <Stat value={sim.waiting} label="waiting" /><Stat value={sim.done} label="finished" tone="text-ink" />
      </Controls>
      <Says sim={sim} />
    </>
  );
});
