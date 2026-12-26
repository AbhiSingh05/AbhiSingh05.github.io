import { GraphSim } from "./engine/Sim";
import { Act, Controls, Log, Says, Stat, Toggle, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

const LINES = 4, ROWS = 10_000, PATIENCE = 3, MANY = 24, comma = (n: number) => n.toLocaleString("en-IN");

/** A page needs an order and its three items. Reading rows takes time, and the database has four connections. */
class Query extends GraphSim {
  index = false;
  joined = false;
  sent = 0;
  answered = 0;
  late = 0;
  running = false;
  private waiting: number[] = [];
  private line: { until: number; from: number }[] = [];
  override demoEvery = 15;

  protected begin() {
    this.nodes = {
      users: { kind: "globe", label: "Visitors", x: 0.09, y: 0.53, nx: 0.22, ny: 0.14 },
      app: { kind: "server", label: "App", x: 0.31, y: 0.53, nx: 0.7, ny: 0.14 },
      db: { kind: "db", label: "Database", x: 0.89, y: 0.53, nx: 0.5, ny: 0.86 },
    };
    for (let i = 0; i < LINES; i++) this.nodes[`c${i}`] = { kind: "cube", glyph: "split", tone: "violet", label: `Connection ${i + 1}`, x: i % 2 ? 0.67 : 0.52, y: i < 2 ? 0.27 : 0.78, nx: i % 2 ? 0.73 : 0.27, ny: i < 2 ? 0.4 : 0.62 };
    this.links = [{ a: "users", b: "app" }, ...Array.from({ length: LINES }, (_, i) => [{ a: "app", b: `c${i}` }, { a: `c${i}`, b: "db" }]).flat()];
    this.packets = []; this.index = this.joined = this.running = false; this.sent = this.answered = this.late = 0; this.waiting = []; this.line = Array.from({ length: LINES }, () => ({ until: 0, from: 0 })); this.says = "Send some traffic at the slow version first.";
  }
  get queries() { return this.joined ? 1 : 4; }
  /** An index over ten thousand rows needs about 14 steps. */
  get rows() { return this.queries * (this.index ? 14 : ROWS); }
  get takes() { return this.queries * (this.index ? 0.07 : 0.55) + 0.1; }
  set(change: { index?: boolean; joined?: boolean }) { Object.assign(this, change); this.says = `Each request now reads ${comma(this.rows)} rows.`; this.emit(); }
  traffic() {
    if (this.running) return;
    this.running = true; this.sent = this.answered = this.late = 0; this.note(`${MANY} requests, ${comma(this.rows)} rows each`); this.says = "Requests share four connections. When all are busy, the rest wait."; this.emit();
    for (let i = 0; i < MANY; i++) this.after(i * 0.14, () => this.send(["users", "app"], { speed: 2.4, onHop: () => { this.waiting.push(this.clock); } }));
  }
  private finish(ok: boolean) {
    if (ok) this.answered++; else this.late++;
    if (++this.sent === MANY) { this.running = false; this.says = this.late ? `${this.late} of ${MANY} requests gave up waiting.` : `All ${MANY} requests were answered in time.`; this.note(this.says, this.late ? "bad" : "ok"); }
    this.emit();
  }
  protected override step(dt: number) {
    super.step(dt);
    while (this.waiting.length && this.clock - this.waiting[0] > PATIENCE) { this.waiting.shift(); this.send(["app", "users"], { tone: "red", label: "timeout", speed: 2 }); this.finish(false); }
    this.line.forEach((l, i) => {
      const id = `c${i}`, left = l.until - this.clock; this.nodes[id].progress = left > 0 ? 1 - left / (l.until - l.from) : undefined;
      if (left > 0 || !this.waiting.length) return;
      this.waiting.shift(); const takes = this.takes; l.from = this.clock; l.until = this.clock + takes;
      this.send(["app", id, "db"], { tone: "violet", speed: 4 }); this.after(takes, () => { this.send(["app", "users"], { tone: "lime", speed: 2.4 }); this.finish(true); });
    });
    this.nodes.app.sub = this.waiting.length ? `${this.waiting.length} waiting` : undefined; this.nodes.app.subTone = "amber"; this.nodes.db.level = this.line.filter((l) => l.until > this.clock).length / LINES;
  }
  demo() { this.traffic(); this.after(8.5, () => { this.set({ index: true, joined: true }); this.traffic(); }); }
}

export default defineSim(() => new Query(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Act main onClick={() => sim.traffic()} disabled={sim.running}>Send {MANY} requests</Act>
        <Toggle label="Add an index" on={sim.index} onChange={(index) => sim.set({ index })} />
        <Toggle label="One query instead of four" on={sim.joined} onChange={(joined) => sim.set({ joined })} />
      </Controls>
      <Controls><Stat value={comma(sim.rows)} label="rows read per request" /><Stat value={sim.answered} label="answered" tone="text-ink" /><Stat value={sim.late} label="timed out" tone="text-warn" /></Controls>
      <Says sim={sim} />
      <Log sim={sim} title="Runs" />
    </>
  );
});
