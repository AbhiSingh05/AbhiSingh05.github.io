import { Sim } from "./engine/Sim";
import { Act, Controls, Log, Says, Slider, Stat, useSim } from "./engine/controls";
import { TONE, type Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const BUCKET = 10;
interface Ball { t: number; lane: number; state: "in" | "ok" | "no" }

class RateLimit extends Sim {
  rate = 3;
  limit = 5;
  tokens = BUCKET;
  accepted = 0;
  rejected = 0;
  measured = 0;
  balls: Ball[] = [];
  /** Accepted and rejected for each of the last seconds. */
  history: [number, number][] = [];
  private due = 0;
  private second = 0;
  private arrivals: number[] = [];
  private flash = 0;
  private lane = 0;
  private shown = 0;
  override demoEvery = 11;

  protected begin() {
    this.rate = 3; this.limit = 5; this.tokens = BUCKET; this.accepted = this.rejected = this.measured = this.due = this.second = this.flash = this.shown = 0; this.balls = []; this.arrivals = []; this.history = [[0, 0]];
    this.says = "Traffic is under the limit, so everything passes.";
  }
  setRate(v: number) { this.rate = v; this.judge(); this.emit(); }
  setLimit(v: number) { this.limit = v; this.judge(); this.emit(); }
  private judge() { this.says = this.rate > this.limit ? `${this.rate} arrive each second and ${this.limit} tokens do. Once the bucket is empty, the extra requests get 429.` : "Traffic is under the limit, so everything passes."; }
  burst() { for (let i = 0; i < 25; i++) this.after(i * 0.03, () => this.arrive()); this.says = "A burst of 25. The bucket covers the first ones, the rest are refused."; this.emit(); }
  private arrive() { this.balls.push({ t: 0, lane: (this.lane = (this.lane + 2) % 5), state: "in" }); }
  private gate(b: Ball) {
    this.arrivals.push(this.clock); const now = this.history.at(-1)!;
    if (this.tokens >= 1) { this.tokens--; b.state = "ok"; this.accepted++; now[0]++; this.note("200 OK", "ok"); }
    else { b.state = "no"; this.rejected++; now[1]++; this.flash = 1; this.note(`429 Too Many Requests, retry after ${Math.ceil(1 / this.limit)} s`, "bad"); }
    b.t = 0;
  }
  protected step(dt: number) {
    this.tokens = Math.min(BUCKET, this.tokens + dt * this.limit); this.flash = Math.max(0, this.flash - dt * 3);
    this.due += dt * this.rate; while (this.due >= 1) { this.due--; this.arrive(); }
    for (const b of this.balls) { b.t += dt * (b.state === "in" ? 0.95 : b.state === "ok" ? 0.95 : 1.1); if (b.state === "in" && b.t >= 1) this.gate(b); }
    this.balls = this.balls.filter((b) => b.state === "in" || b.t < 1);
    if (Math.floor(this.clock) > this.second) { this.second = Math.floor(this.clock); this.history = [...this.history, [0, 0] as [number, number]].slice(-24); }
    if (this.clock - this.shown > 0.2) { this.shown = this.clock; this.arrivals = this.arrivals.filter((t) => t > this.clock - 1); this.measured = this.arrivals.length; this.emit(); }
  }
  draw(p: Painter) {
    const c = p.ctx, u = p.unit * (p.narrow ? 1.25 : 1.15), y = p.h * 0.45, gx = p.w * 0.46, left = p.w * 0.1, right = p.w * 0.88, empty = this.tokens < 1;
    for (let i = 0; i < 5; i++) { const yy = y + (i - 2) * u * 0.24; p.line(left, yy, right, yy, "rgb(130 146 255 / .16)", 1); }
    // the gate: a frame of light that turns red when it refuses
    const color = this.flash > 0.05 || empty ? TONE.red : TONE.lime, top = y - u * 0.95, low = y + u * 0.85, g = c.createLinearGradient(0, top, 0, low); g.addColorStop(0, `${color}88`); g.addColorStop(1, `${color}11`);
    c.fillStyle = g; c.fillRect(gx - u * 0.18, top, u * 0.36, low - top); p.glow(gx, y, u * 1.4, u * 1.8, color, 0.3 + this.flash * 0.5); p.line(gx, top, gx, low, color, 2.5); p.block(gx, low + u * 0.1, u * 0.42, u * 0.16, empty ? "red" : "lime"); 
    // the bucket of tokens above it
    const bw = u * 2.7, bh = u * 0.62, bx = gx - bw / 2, by = top - bh - u * 0.18; c.fillStyle = "rgb(12 17 54 / .9)"; c.strokeStyle = "rgb(170 182 255 / .7)"; c.lineWidth = 1.3; c.beginPath(); c.roundRect(bx, by, bw, bh, 7); c.fill(); c.stroke();
    for (let i = 0; i < BUCKET; i++) { const k = Math.max(0, Math.min(1, this.tokens - i)), cx = bx + bw * ((i + 0.5) / BUCKET), r = bw / BUCKET * 0.33; c.fillStyle = "#1d2558"; c.beginPath(); c.arc(cx, by + bh / 2, r, 0, 7); c.fill(); if (k > 0) { c.globalAlpha = k; c.fillStyle = TONE.lime; c.beginPath(); c.arc(cx, by + bh / 2, r * k, 0, 7); c.fill(); c.globalAlpha = 1; } }
    if (!p.preview) p.text("Tokens", gx, by - 8, 13, "ink", { plate: true });
    p.node(left, y, { kind: "globe", label: "Clients" }); p.node(right, y, { kind: "server", tone: "lime", label: "API", level: Math.min(1, this.measured / 12) });
    for (const b of this.balls) {
      const yy = y + (b.lane - 2) * u * 0.24;
      if (b.state === "in") p.bead(left + (gx - left) * b.t, yy, u * 0.13, "cyan", 0);
      else if (b.state === "ok") p.bead(gx + (right - gx) * b.t, yy, u * 0.13, "lime", 0);
      else { c.globalAlpha = 1 - b.t * 0.8; p.bead(gx - b.t * u * (1.3 + b.lane * 0.35), yy + b.t * b.t * u * 2, u * 0.13, "red"); if (!p.preview && b.lane % 2 === 0) p.text("429", gx - b.t * u * (1.3 + b.lane * 0.35), yy + b.t * b.t * u * 2 - 12, 12, "red", { mono: true }); c.globalAlpha = 1; }
    }
    if (p.preview) return;
    // the last seconds as bars
    const base = p.h - 16, most = Math.max(8, ...this.history.map(([a, b]) => a + b)), hh = p.h * 0.15, step = (p.w * 0.8) / 24;
    this.history.forEach(([a, b], i) => { const x = p.w * 0.1 + i * step, ha = (a / most) * hh, hb = (b / most) * hh; c.fillStyle = TONE.lime; c.fillRect(x, base - ha, step * 0.7, ha); if (hb) { c.fillStyle = TONE.red; c.fillRect(x, base - ha - hb - (ha ? 2 : 0), step * 0.7, hb); } });
    p.line(p.w * 0.1, base + 1, p.w * 0.9, base + 1, "rgb(170 182 255 / .4)", 1); p.text("Requests each second", p.w * 0.1, base - hh - 10, 12, "dim", { align: "left" });
  }
  demo() { this.after(2.2, () => this.burst()); this.after(6, () => this.setRate(12)); }
}

export default defineSim(() => new RateLimit(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Slider label="Incoming per second" value={sim.rate} min={0} max={25} onChange={(v) => sim.setRate(v)} />
        <Slider label="Limit per second" value={sim.limit} min={1} max={15} onChange={(v) => sim.setLimit(v)} />
        <Act main onClick={() => sim.burst()}>Send 25 at once</Act>
      </Controls>
      <Says sim={sim} />
      <Controls><Stat value={sim.accepted} label="accepted" /><Stat value={sim.rejected} label="rejected with 429" tone="text-warn" /><Stat value={sim.measured} label="requests in the last second" tone="text-ink" /></Controls>
      <Log sim={sim} title="Responses" />
    </>
  );
});
