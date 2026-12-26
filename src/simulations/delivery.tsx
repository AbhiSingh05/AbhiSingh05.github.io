import { Sim } from "./engine/Sim";
import { Act, Controls, Log, Says, Stat, Toggle, useSim } from "./engine/controls";
import { TONE, type Painter, type Point } from "./engine/painter";
import { defineSim } from "./engine/types";

const COLS = 9, ROWS = 6, STEPS = ["Placed", "Packed", "Picked up", "On the way", "Delivered"] as const;
/** Blocks a second. */
const SPEED = 1.15;

class Delivery extends Sim {
  route: Point[] = [];
  status = -1;
  online = true;
  /** Where the rider really is, and where the customer last heard they were, in blocks along the route. */
  done = 0;
  heard = 0;
  sent = 0;
  private lastPush = 0;
  private trip = 0;
  override demoEvery = 17;

  protected begin() { this.online = true; this.sent = 0; this.trip = 0; this.plan([{ x: 1, y: 4 }, { x: 1, y: 2 }, { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 7, y: 3 }, { x: 7, y: 1 }]); this.says = "Place an order to send out the rider."; }
  private plan(route: Point[]) { this.route = route; this.status = -1; this.done = this.heard = 0; }
  get length() { return this.route.slice(1).reduce((sum, b, i) => sum + Math.abs(b.x - this.route[i].x) + Math.abs(b.y - this.route[i].y), 0); }
  get left() { return Math.max(0, Math.ceil((this.length - this.heard) / SPEED)); }

  order() {
    if (this.status >= 0 && this.status < 4) return;
    if (this.status === 4) this.newRoute();
    const trip = ++this.trip, later = (s: number, run: () => void) => this.after(s, () => { if (trip === this.trip) run(); });
    this.status = 0; this.push("status", "placed"); this.says = "Order placed. The shop is packing it."; this.emit();
    later(1.3, () => this.move(1, "packed", "Packed. A rider is on the way to the shop."));
    later(2.6, () => this.move(2, "picked_up", "The rider has the order."));
    later(3.6, () => this.move(3, "on_the_way", "On the way. Each dot on the route is a location update."));
  }
  private move(status: number, name: string, says: string) { this.status = status; this.push("status", name); this.says = says; this.emit(); }
  private push(event: string, value: string) { if (!this.online) return; this.sent++; this.note(`{"event":"${event}","value":"${value}"}`, "ok"); }
  setOnline(online: boolean) {
    this.online = online;
    if (!online) { this.note("socket closed", "bad"); this.says = "Connection lost. The rider keeps moving, but the customer sees the last known point."; }
    else { this.heard = this.done; this.note("socket open, latest state received", "ok"); this.says = "Back online. The map jumps to the current position."; }
    this.emit();
  }
  newRoute() {
    const r = (n: number) => 1 + Math.floor(Math.random() * n), a = { x: 1, y: r(ROWS - 2) }, b = { x: COLS - 2, y: r(ROWS - 2) }, m = 3 + Math.floor(Math.random() * 3), row = r(ROWS - 2);
    const raw = [a, { x: a.x + 1, y: a.y }, { x: a.x + 1, y: row }, { x: m + 1, y: row }, { x: m + 1, y: b.y }, b];
    this.trip++; this.plan(raw.filter((p, i) => i === 0 || p.x !== raw[i - 1].x || p.y !== raw[i - 1].y)); this.says = "New route planned."; this.emit();
  }
  where(d: number): Point & { angle: number } {
    let left = d;
    for (let i = 1; i < this.route.length; i++) {
      const a = this.route[i - 1], b = this.route[i], long = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      if (left <= long || i === this.route.length - 1) { const t = Math.min(1, left / long); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) }; }
      left -= long;
    }
    return { ...this.route[0], angle: 0 };
  }
  protected step(dt: number) {
    if (this.status !== 3) return;
    this.done = Math.min(this.length, this.done + dt * SPEED);
    if (this.clock - this.lastPush > 0.5) {
      this.lastPush = this.clock;
      if (this.online) { this.heard = this.done; const p = this.where(this.done); this.push("location", `${p.x.toFixed(2)},${p.y.toFixed(2)}`); this.emit(); }
    }
    if (this.done >= this.length) { if (this.online) this.heard = this.done; this.move(4, "delivered", this.online ? "Delivered." : "Delivered, but the customer does not know it yet. Reconnect to catch up."); }
  }
  draw(p: Painter) {
    const c = p.ctx, cw = p.w / COLS, ch = p.h / ROWS, at = (q: Point) => ({ x: (q.x + 0.5) * cw, y: (q.y + 0.5) * ch }), road = Math.min(cw, ch) * 0.24;
    // blocks of buildings and parks between the roads
    for (let x = -1; x < COLS; x++) for (let y = -1; y < ROWS; y++) {
      const seed = (x * 7 + y * 13 + 40) % 9, l = (x + 0.5) * cw + road, t = (y + 0.5) * ch + road, w = cw - road * 2, h = ch - road * 2, park = seed === 4;
      c.fillStyle = park ? "rgb(40 130 110 / .38)" : "rgb(36 44 104 / .66)"; c.beginPath(); c.roundRect(l, t, w, h, 5); c.fill(); c.strokeStyle = "rgb(150 164 255 / .2)"; c.lineWidth = 1; c.stroke();
      if (park) { c.fillStyle = "rgb(90 220 170 / .4)"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(l + w * (0.2 + i * 0.2), t + h * (0.35 + (i % 2) * 0.3), Math.min(w, h) * 0.1, 0, 7); c.fill(); } }
      else for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) if ((seed + i * 2 + k) % 3) { c.fillStyle = `rgb(150 164 255 / ${0.1 + ((seed + i + k) % 4) * 0.05})`; c.fillRect(l + w * (0.1 + i * 0.29), t + h * (0.14 + k * 0.4), w * 0.22, h * 0.3); }
    }
    const trace = (upTo: number, color: string, width: number, dash?: number[]) => {
      c.strokeStyle = color; c.lineWidth = width; c.lineJoin = c.lineCap = "round"; if (dash) c.setLineDash(dash); c.beginPath();
      let left = upTo; this.route.forEach((q, i) => { const s = at(q); if (!i) { c.moveTo(s.x, s.y); return; } if (left <= 0) return; const a = this.route[i - 1], long = Math.abs(q.x - a.x) + Math.abs(q.y - a.y), t = Math.min(1, left / long), e = at({ x: a.x + (q.x - a.x) * t, y: a.y + (q.y - a.y) * t }); c.lineTo(e.x, e.y); left -= long; });
      c.stroke(); c.setLineDash([]);
    };
    trace(99, "rgb(160 142 255 / .22)", road * 0.9); trace(99, "rgb(160 142 255 / .9)", 2, [3, 8]);
    if (this.heard > 0) { trace(this.heard, "rgb(63 233 255 / .28)", road * 0.9); trace(this.heard, TONE.cyan, 3); }
    const pin = (q: Point, color: string, label: string) => { const s = at(q), r = Math.max(8, road * 0.85); p.glow(s.x, s.y, r * 3, r * 3, color, 0.7); c.fillStyle = color; c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.fill(); c.fillStyle = "#070a1c"; c.beginPath(); c.arc(s.x, s.y, r * 0.42, 0, 7); c.fill(); if (!p.preview) p.text(label, s.x, s.y + r + 18, 13, "ink", { plate: true }); };
    pin(this.route[0], TONE.lime, "Shop"); pin(this.route.at(-1)!, TONE.violet, "Customer");
    if (this.status < 2) return;
    const real = this.where(this.done), r = at(real);
    if (!this.online && this.heard < this.done) { const g = at(this.where(this.heard)); c.strokeStyle = TONE.amber; c.setLineDash([4, 4]); c.lineWidth = 2; c.beginPath(); c.arc(g.x, g.y, road * 1.1, 0, 7); c.stroke(); c.setLineDash([]); if (!p.preview) p.text("Customer sees", g.x, g.y - road * 1.5, 12, "amber", { plate: true }); }
    // the van, from above
    const s = Math.max(15, road * 1.5); p.glow(r.x, r.y, s * 2.4, s * 2.4, TONE.cyan, 0.8); c.save(); c.translate(r.x, r.y); c.rotate(real.angle);
    c.fillStyle = "#04061a"; for (const [a, b] of [[-0.55, -0.62], [0.3, -0.62], [-0.55, 0.46], [0.3, 0.46]]) c.fillRect(a * s, b * s, s * 0.34, s * 0.16);
    const f = c.createLinearGradient(0, -s / 2, 0, s / 2); f.addColorStop(0, "#fff"); f.addColorStop(1, "#9fb0f5"); c.fillStyle = f; c.beginPath(); c.roundRect(-s * 0.85, -s * 0.5, s * 1.1, s, s * 0.12); c.fill();
    c.fillStyle = TONE.lime; c.beginPath(); c.roundRect(s * 0.28, -s * 0.44, s * 0.6, s * 0.88, s * 0.18); c.fill(); c.fillStyle = "#0b1036"; c.fillRect(s * 0.45, -s * 0.34, s * 0.16, s * 0.68); c.fillRect(-s * 0.6, -s * 0.06, s * 0.6, s * 0.12); c.restore();
  }
  demo() { this.order(); this.after(6.5, () => this.setOnline(false)); this.after(9, () => this.setOnline(true)); }
}

export default defineSim(() => new Delivery(), ({ sim }) => {
  useSim(sim);
  const busy = sim.status >= 0 && sim.status < 4;
  return (
    <>
      <Controls>
        <Act main onClick={() => sim.order()} disabled={busy}>{sim.status === 4 ? "Order again" : "Place an order"}</Act>
        <Act onClick={() => sim.newRoute()} disabled={busy}>New route</Act>
        <Toggle label="Connected" on={sim.online} onChange={(v) => sim.setOnline(v)} />
        <Stat value={sim.status === 3 ? `${sim.left} s` : "–"} label="until arrival" /><Stat value={sim.sent} label="messages" tone="text-ink" />
      </Controls>
      <ol className="flex flex-wrap gap-x-5 gap-y-1 text-[.95rem]" aria-label="Order status">
        {STEPS.map((s, i) => <li key={s} aria-current={i === sim.status ? "step" : undefined} className={`flex items-center gap-2 ${i <= sim.status ? "font-semibold text-ink" : "text-muted"}`}><i className={`size-2.5 rounded-full ${i <= sim.status ? "bg-cyan" : "border border-edge"}`} />{s}</li>)}
      </ol>
      <Says sim={sim} />
      <Log sim={sim} title="WebSocket messages (simulated)" />
    </>
  );
});
