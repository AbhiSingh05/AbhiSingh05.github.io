import { Sim } from "./engine/Sim";
import { Act, Controls, Log, Says, Slider, Stat, useSim } from "./engine/controls";
import { TONE, type Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const SIZES = [100, 1_000, 10_000, 100_000, 1_000_000];
const comma = (n: number) => Math.round(n).toLocaleString("en-IN");

class Indexing extends Sim {
  size = 2;
  /** The table in the order it was written, and the same keys in order: the index. Keys are even, so an odd one is never found. */
  table = new Int32Array();
  index = new Int32Array();
  result: { key: number; found: boolean; scan: number; steps: [number, number][] } | null = null;
  /** 0 to 1: how far the replay of each search is. */
  scanned = 0;
  stepped = 0;
  private shown = 0;
  override demoEvery = 8;

  protected begin() { this.build(2); this.says = "Pick a size and run a query. Both searches look for the same row."; }
  build(size: number) {
    this.size = size; const n = SIZES[size]; this.index = Int32Array.from({ length: n }, (_, i) => i * 2); this.table = this.index.slice();
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = this.table[i]; this.table[i] = this.table[j]; this.table[j] = t; }
    this.result = null; this.scanned = this.stepped = 0; this.says = `${comma(n)} rows generated.`; this.emit();
  }
  run(missing = false) {
    const n = this.table.length, key = missing ? Math.floor(Math.random() * n) * 2 + 1 : this.table[Math.floor(n * (0.25 + Math.random() * 0.75))];
    let scan = 0, found = false;
    for (; scan < n && !found; scan++) found = this.table[scan] === key;
    const steps: [number, number][] = []; let lo = 0, hi = n - 1;
    while (lo <= hi) { steps.push([lo / n, (hi + 1) / n]); const mid = (lo + hi) >> 1, v = this.index[mid]; if (v === key) break; if (v < key) lo = mid + 1; else hi = mid - 1; }
    this.result = { key, found, scan, steps }; this.scanned = this.stepped = 0; this.note(`SELECT * FROM orders WHERE id = ${key}`); this.says = "Searching both ways, slowed down so you can watch."; this.emit();
  }
  protected step(dt: number) {
    if (!this.result || this.scanned >= 1) return;
    this.stepped = Math.min(1, this.stepped + dt / 1.1); this.scanned = Math.min(1, this.scanned + dt / 4);
    if (this.scanned >= 1) {
      const { scan, steps, found } = this.result; this.note(`Full scan: ${comma(scan)} comparisons. Index: ${steps.length}.`, "ok");
      this.says = found ? `Same row, ${comma(scan)} comparisons against ${steps.length}.` : `The row does not exist. The scan had to read all ${comma(scan)} rows to be sure, the index needed ${steps.length} comparisons.`; this.emit();
    } else if (this.clock - this.shown > 0.05) { this.shown = this.clock; this.emit(); }
  }
  draw(p: Painter) {
    const c = p.ctx, pad = p.preview ? 14 : 20, tall = p.narrow, bw = tall ? p.w - pad * 2 : (p.w - pad * 3) / 2, bh = tall ? (p.h - pad * 3) / 2 : p.h - pad * 2, r = this.result, head = p.preview ? 0 : 30;
    const panel = (x: number, y: number, title: string) => { c.fillStyle = "rgb(8 12 42 / .72)"; c.strokeStyle = "rgb(150 164 255 / .3)"; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, bw, bh, 10); c.fill(); c.stroke(); if (!p.preview) p.text(title, x + 14, y + 23, 14, "ink", { align: "left" }); };
    // left: every cell stands for a share of the rows
    panel(pad, pad, "Without an index"); const cols = p.preview ? 12 : tall ? 20 : 22, x0 = pad + 14, gw = bw - 28, z = gw / cols, y0 = pad + head + 12, rows = Math.floor((bh - head - 24) / z), cells = cols * rows, n = this.table.length, reached = r ? (r.scan / n) * cells * this.scanned : 0;
    for (let i = 0; i < cells; i++) {
      const x = x0 + (i % cols) * z, y = y0 + Math.floor(i / cols) * z, heat = r && i < reached ? Math.max(0.42, 1 - (reached - i) / 16) : 0;
      c.fillStyle = "#1c2459"; c.beginPath(); c.roundRect(x + 1, y + 1, z - 2.5, z - 2.5, 2); c.fill();
      if (heat) { c.globalAlpha = heat; c.fillStyle = heat > 0.85 && this.scanned < 1 ? "#fff" : TONE.violet; c.beginPath(); c.roundRect(x + 1, y + 1, z - 2.5, z - 2.5, 2); c.fill(); c.globalAlpha = 1; }
    }
    if (r?.found && this.scanned >= 1) { const i = Math.min(cells - 1, Math.floor(reached)), x = x0 + ((i % cols) + 0.5) * z, y = y0 + (Math.floor(i / cols) + 0.5) * z; p.bead(x, y, z * 0.42, "lime"); }
    // right: what is still possible after each comparison
    const rx = tall ? pad : pad * 2 + bw, ry = tall ? pad * 2 + bh : pad; panel(rx, ry, "With an index");
    const levels = Math.ceil(Math.log2(n)) + 1, lh = (bh - head - 24) / levels, shown = r ? Math.ceil(r.steps.length * this.stepped) : 0, iw = bw - 28;
    for (let i = 0; i < levels; i++) {
      const y = ry + head + 12 + i * lh, h = Math.max(2, lh * 0.52), s = r && i < shown ? r.steps[i] : i === 0 ? ([0, 1] as const) : null; c.fillStyle = "#151b48"; c.fillRect(rx + 14, y, iw, h);
      if (!s) continue; const x = rx + 14 + s[0] * iw, w = Math.max(3, (s[1] - s[0]) * iw), last = r && i === r.steps.length - 1; c.fillStyle = r && i < shown ? (last ? (r.found ? TONE.lime : TONE.red) : TONE.cyan) : "#3b478f"; c.fillRect(x, y, w, h); if (r && i === shown - 1) p.glow(x + w / 2, y + h / 2, Math.max(22, w * 0.55), 20, TONE.cyan, 0.6);
    }
  }
  demo() { this.run(); }
}

export default defineSim(() => new Indexing(), ({ sim }) => {
  useSim(sim);
  const r = sim.result;
  return (
    <>
      <Controls>
        <Slider label="Rows" value={sim.size} min={0} max={SIZES.length - 1} shown={comma(SIZES[sim.size])} onChange={(v) => sim.build(v)} />
        <Act main onClick={() => sim.run()}>Find a row</Act><Act onClick={() => sim.run(true)}>Find a missing row</Act>
      </Controls>
      <Says sim={sim} />
      <Controls>
        <Stat value={r ? comma(r.scan * sim.scanned) : "–"} label="comparisons without an index" tone="text-violet" /><Stat value={r ? Math.ceil(r.steps.length * sim.stepped) : "–"} label="with an index" />
      </Controls>
      <Log sim={sim} title="Queries" />
    </>
  );
});
