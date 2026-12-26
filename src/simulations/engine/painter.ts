/* Draws the scenes: isometric machines on glowing pads, joined by light. It only paints, it decides nothing. */
export const TONE = { cyan: "#3fe9ff", violet: "#a08eff", lime: "#c6ff4a", red: "#ff4f6d", amber: "#ffc24a", ink: "#eef0ff", dim: "#8d97cf" } as const;
export type Tone = keyof typeof TONE;
export type NodeKind = "screen" | "server" | "db" | "globe" | "cube";
export type Glyph = "atom" | "braces" | "split" | "shield" | "key" | "branch" | "hammer" | "check" | "rocket" | "commit" | "wifi" | "lock" | "user" | "box";

const TURN = Math.PI * 2;
const GLYPHS: Record<Glyph, string> = {
  atom: "M12 10.500a1.500 1.500 0 1 1 0 3a1.500 1.500 0 0 1 0-3M2 12a10 4 0 1 0 20 0a10 4 0 1 0-20 0M7 3.300a4 10 -30 1 0 10 17.400a4 10 -30 1 0-10-17.400M17 3.300a4 10 30 1 0-10 17.400a4 10 30 1 0 10-17.400",
  braces: "M8 3q-3 0-3 3v3q0 3-3 3q3 0 3 3v3q0 3 3 3M16 3q3 0 3 3v3q0 3 3 3q-3 0-3 3v3q0 3-3 3",
  split: "M2 12h7M9 12l5-7h7M9 12h12M9 12l5 7h7",
  shield: "M12 2l8 3v6q0 8-8 11q-8-3-8-11V5zM8.500 12l2.500 2.500l4.500-5",
  key: "M7.500 11a4.500 4.500 0 1 0 0 9a4.500 4.500 0 0 0 0-9M11 12.500L20 3.500M16 7.500l3 3",
  branch: "M6 3v12M6 15a3 3 0 1 0 0 6a3 3 0 0 0 0-6M18 3a3 3 0 1 0 0 6a3 3 0 0 0 0-6M18 9q0 6-9 8",
  hammer: "M13 7L4 16l4 4l9-9M11 4l9 9M14 2l8 8",
  check: "M4 13l5 5L20 6",
  rocket: "M12 2q6 5 4 13H8Q6 7 12 2M8 12l-4 5h4M16 12l4 5h-4M12 18v4",
  commit: "M2 12h6M16 12h6M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8",
  wifi: "M2 9q10-9 20 0M6 13q6-5 12 0M10 17q2-2 4 0",
  lock: "M5 11h14v10H5zM8 11V7q0-4 4-4t4 4v4",
  user: "M12 3a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 21q0-7 8-7t8 7",
  box: "M12 2l9 5v10l-9 5l-9-5V7zM3 7l9 5l9-5M12 12v10",
};
const glyphPaths = new Map<Glyph, Path2D>();
const glyphOf = (g: Glyph) => { let p = glyphPaths.get(g); if (!p) glyphPaths.set(g, (p = new Path2D(GLYPHS[g]))); return p; };

const rgba = (hex: string, a: number) => `rgb(${parseInt(hex.slice(1, 3), 16)} ${parseInt(hex.slice(3, 5), 16)} ${parseInt(hex.slice(5, 7), 16)} / ${a})`;
const glows = new Map<string, HTMLCanvasElement>();
function glowSprite(color: string) {
  let c = glows.get(color);
  if (!c) {
    c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!, f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, rgba(color, 0.85)); f.addColorStop(0.3, rgba(color, 0.34)); f.addColorStop(0.65, rgba(color, 0.08)); f.addColorStop(1, rgba(color, 0));
    g.fillStyle = f; g.fillRect(0, 0, 128, 128); glows.set(color, c);
  }
  return c;
}

export interface NodeLook {
  kind: NodeKind; glyph?: Glyph; tone?: Tone; label: string; sub?: string; subTone?: Tone;
  down?: boolean; ghost?: boolean;
  /** 0 to 1: how busy it is. Lights up servers and databases. */
  level?: number;
  /** 0 to 1: just touched by a packet. */
  hot?: number;
  /** 0 to 1: a ring around the pad. */
  progress?: number;
}

export class Painter {
  w = 0; h = 0; narrow = false; preview = false; clock = 0; still = false;
  private room: HTMLCanvasElement | null = null;
  constructor(readonly ctx: CanvasRenderingContext2D) {}

  resize(w: number, h: number, dpr: number, preview: boolean) {
    this.w = w; this.h = h; this.preview = preview; this.narrow = !preview && w < 560;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = document.createElement("canvas"); c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
    const g = c.getContext("2d")!; g.scale(dpr, dpr);
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#050820"); sky.addColorStop(0.6, "#0a0f33"); sky.addColorStop(1, "#050719");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const lamp = (x: number, y: number, r: number, color: string, a: number) => {
      const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, rgba(color, a)); f.addColorStop(1, rgba(color, 0)); g.fillStyle = f; g.fillRect(0, 0, w, h);
    };
    lamp(w * 0.5, h * 0.52, Math.max(w, h) * 0.52, "#5b4bff", 0.34); lamp(w * 0.12, h, w * 0.4, "#0aa5e8", 0.16); lamp(w, 0, w * 0.4, "#c63ab0", 0.1);
    // the floor: an isometric grid that fades towards the edges
    const step = preview ? 24 : 38; g.lineWidth = 1; g.strokeStyle = "rgb(130 146 255 / .13)"; g.beginPath();
    for (let x = -h * 2; x < w + h * 2; x += step) { g.moveTo(x, 0); g.lineTo(x + h * 2, h); g.moveTo(x, 0); g.lineTo(x - h * 2, h); }
    g.stroke();
    const edge = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.68); edge.addColorStop(0, "transparent"); edge.addColorStop(1, "rgb(3 4 16 / .78)");
    g.fillStyle = edge; g.fillRect(0, 0, w, h);
    this.room = c;
  }
  clear() { if (this.room) this.ctx.drawImage(this.room, 0, 0, this.w, this.h); }

  /** The size everything else is measured in. */
  get unit() { if (this.preview) return Math.min(this.w * 0.069, this.h * 0.135); return this.narrow ? Math.min(this.w * 0.12, this.h * 0.062) : Math.min(this.w * 0.058, this.h * 0.125); }

  glow(x: number, y: number, rx: number, ry: number, color: string, alpha: number) {
    const c = this.ctx, old = c.globalAlpha; c.globalCompositeOperation = "lighter"; c.globalAlpha = old * Math.min(1, alpha);
    c.drawImage(glowSprite(color), x - rx, y - ry, rx * 2, ry * 2); c.globalCompositeOperation = "source-over"; c.globalAlpha = old;
  }
  line(x1: number, y1: number, x2: number, y2: number, color: string, width: number, dash?: number[]) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); if (dash) c.setLineDash([]);
  }
  cable(a: Point, b: Point, tone: Tone = "violet", off = false) {
    const color = TONE[tone];
    if (off) { this.line(a.x, a.y, b.x, b.y, rgba(TONE.dim, 0.35), 1.4, [3, 7]); return; }
    this.line(a.x, a.y, b.x, b.y, "rgb(4 6 22 / .8)", 6); this.line(a.x, a.y, b.x, b.y, rgba(color, 0.18), 7); this.line(a.x, a.y, b.x, b.y, rgba(color, 0.8), 1.5);
  }
  /** A glass tube around a cable, strength 0 to 1. */
  tunnel(a: Point, b: Point, strength: number, tone: Tone = "cyan") {
    if (strength <= 0) return;
    const c = this.ctx, long = Math.hypot(b.x - a.x, b.y - a.y), r = this.unit * 0.36, reach = long * strength;
    c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    const f = c.createLinearGradient(0, -r, 0, r); f.addColorStop(0, rgba(TONE[tone], 0.5)); f.addColorStop(0.3, rgba(TONE[tone], 0.08)); f.addColorStop(0.75, rgba(TONE[tone], 0.06)); f.addColorStop(1, rgba(TONE[tone], 0.4));
    c.fillStyle = f; c.beginPath(); c.roundRect(0, -r, reach, r * 2, r); c.fill(); c.strokeStyle = rgba(TONE[tone], 0.75); c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = rgba(TONE[tone], 0.3); c.beginPath();
    for (let x = ((this.clock * 26) % 26) - 13; x < reach - 5; x += 26) if (x > 5) { c.moveTo(x, -r); c.quadraticCurveTo(x + 7, 0, x, r); }
    c.stroke(); c.restore();
  }
  bead(x: number, y: number, r: number, tone: Tone, angle?: number) {
    const c = this.ctx, color = TONE[tone];
    if (angle !== undefined) {
      const l = r * 7, f = c.createLinearGradient(x, y, x - Math.cos(angle) * l, y - Math.sin(angle) * l); f.addColorStop(0, rgba(color, 0.85)); f.addColorStop(1, rgba(color, 0));
      c.strokeStyle = f; c.lineWidth = r * 1.3; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(angle) * l, y - Math.sin(angle) * l); c.stroke();
    }
    this.glow(x, y, r * 3.4, r * 3.4, color, 0.85);
    const f = c.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r); f.addColorStop(0, "#fff"); f.addColorStop(0.4, "#fff"); f.addColorStop(1, color);
    c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TURN); c.fill();
  }
  text(words: string, x: number, y: number, size: number, tone: Tone = "ink", { plate = false, align = "center" as CanvasTextAlign, mono = false } = {}) {
    const c = this.ctx; c.font = mono ? `600 ${size}px ui-monospace, Menlo, Consolas, monospace` : `620 ${size}px "Archivo Variable", system-ui, sans-serif`; c.textAlign = align;
    if (plate) { const w = c.measureText(words).width + 12; c.fillStyle = "rgb(4 6 24 / .84)"; c.beginPath(); c.roundRect(x - w / 2, y - size - 1, w, size + 8, 4); c.fill(); }
    c.fillStyle = TONE[tone]; c.fillText(words, x, y + 1);
  }

  /** A block standing on the floor: x, y is the middle of its base, s half its width. */
  block(x: number, y: number, s: number, height: number, tone: Tone | null = null) {
    const c = this.ctx, hh = s * 0.5, t = y - height;
    const side = (dir: 1 | -1, a: string, b: string) => {
      const f = c.createLinearGradient(0, t, 0, y + hh); f.addColorStop(0, a); f.addColorStop(1, b); c.fillStyle = f;
      c.beginPath(); c.moveTo(x + dir * s, t); c.lineTo(x, t + hh); c.lineTo(x, y + hh); c.lineTo(x + dir * s, y); c.closePath(); c.fill();
    };
    side(-1, "#39428a", "#10163d"); side(1, "#222a63", "#090d2a");
    const f = c.createLinearGradient(x - s, t - hh, x + s, t + hh); f.addColorStop(0, "#8d98dc"); f.addColorStop(1, "#3c478f"); c.fillStyle = f;
    c.beginPath(); c.moveTo(x, t - hh); c.lineTo(x + s, t); c.lineTo(x, t + hh); c.lineTo(x - s, t); c.closePath(); c.fill();
    c.strokeStyle = tone ? rgba(TONE[tone], 0.9) : "rgb(190 200 255 / .6)"; c.lineWidth = 1; c.stroke();
    c.strokeStyle = "rgb(170 182 255 / .35)"; c.beginPath(); c.moveTo(x - s, t); c.lineTo(x - s, y); c.lineTo(x, y + hh); c.lineTo(x + s, y); c.lineTo(x + s, t); c.moveTo(x, t + hh); c.lineTo(x, y + hh); c.stroke();
  }
  private drum(x: number, y: number, s: number, height: number, tone: Tone, lit: boolean) {
    const c = this.ctx, ry = s * 0.42, t = y - height, f = c.createLinearGradient(x - s, 0, x + s, 0);
    f.addColorStop(0, "#1b2257"); f.addColorStop(0.28, "#95a0e2"); f.addColorStop(0.5, "#414c95"); f.addColorStop(1, "#11163c");
    c.fillStyle = f; c.beginPath(); c.ellipse(x, y, s, ry, 0, 0, Math.PI); c.lineTo(x - s, t); c.ellipse(x, t, s, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = lit ? TONE[tone] : "#2b3370"; c.lineWidth = 1.7; c.beginPath(); c.ellipse(x, y - height * 0.45, s, ry, 0, 0.06, Math.PI - 0.06); c.stroke();
    c.fillStyle = "#5e69b3"; c.beginPath(); c.ellipse(x, t, s, ry, 0, 0, TURN); c.fill(); c.strokeStyle = "rgb(200 208 255 / .7)"; c.lineWidth = 1; c.stroke();
  }
  private glyph(g: Glyph, x: number, y: number, size: number, color: string) {
    const c = this.ctx; this.glow(x, y, size * 1.1, size * 1.1, color, 0.5);
    c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.strokeStyle = color; c.lineWidth = 2; c.lineCap = c.lineJoin = "round"; c.stroke(glyphOf(g)); c.restore();
  }

  /** One machine on its pad. x, y is the point the cables meet. */
  node(x: number, y: number, look: NodeLook) {
    const c = this.ctx, u = this.unit, tone: Tone = look.down ? "red" : look.tone ?? "cyan", color = TONE[tone], hot = look.hot ?? 0, base = y + u * 0.28, k = this.clock;
    const pad = (s: number) => { c.beginPath(); c.moveTo(x, base - s * 0.5); c.lineTo(x + s, base); c.lineTo(x, base + s * 0.5); c.lineTo(x - s, base); c.closePath(); };
    this.glow(x, base, u * (1.7 + hot * 0.5), u * (0.9 + hot * 0.3), color, 0.28 + hot * 0.6);
    pad(u * 1.12); c.fillStyle = "rgb(9 13 44 / .9)"; c.fill(); c.lineWidth = 1.4; c.strokeStyle = rgba(color, look.ghost ? 0.35 : 0.75); if (look.ghost) c.setLineDash([4, 5]); c.stroke(); c.setLineDash([]);
    if (look.progress !== undefined) {
      pad(u * 1.3); const long = 4 * Math.hypot(u * 1.3, u * 0.65); c.strokeStyle = rgba(color, 0.18); c.lineWidth = 3; c.stroke();
      c.setLineDash([long * look.progress, long]); c.strokeStyle = color; c.stroke(); c.setLineDash([]);
    }
    c.globalAlpha = look.ghost ? 0.3 : look.down ? 0.75 : 1;
    const level = look.level ?? 0.35, s = u * 0.72, blink = (i: number) => (this.still ? 1 : 0.6 + 0.4 * Math.sin(k * (2 + i * 0.7) + i * 2 + x));
    if (look.kind === "server") {
      for (let i = 0; i < 3; i++) {
        const yy = base - i * u * 0.42, on = level > i / 3 - 0.001 && !look.down; this.block(x, yy, s, u * 0.32, i === 2 ? tone : null);
        // lights follow the slope of the left face
        for (let d = 0; d < 4; d++) { const q = 0.16 + d * 0.2, px = x - s * (1 - q), py = yy - u * 0.16 + s * 0.5 * q; c.fillStyle = look.down ? rgba(TONE.red, blink(i + d)) : on ? rgba(level > 0.85 ? TONE.amber : color, d === 0 ? 1 : 0.75 * blink(i + d)) : "#262e6a"; c.fillRect(px - 1.5, py - 1, d === 0 ? 3 : u * 0.09, 2); }
      }
    } else if (look.kind === "db") {
      for (let i = 0; i < 3; i++) this.drum(x, base - i * u * 0.36, s * 0.86, u * 0.31, tone, level > i / 3 - 0.001);
    } else if (look.kind === "screen") {
      this.block(x, base, s * 0.8, u * 0.1);
      const pw = s * 1.5, ph = u * 1.02, slope = 0.5;
      c.save(); c.transform(1, slope * 0.5, 0, 1, x - pw / 2, base - ph - u * 0.38);
      c.fillStyle = "#6d78c4"; c.beginPath(); c.roundRect(u * 0.07, -u * 0.05, pw, ph, 4); c.fill();
      const f = c.createLinearGradient(0, 0, pw, ph); f.addColorStop(0, "#1c2460"); f.addColorStop(1, "#060922"); c.fillStyle = f; c.beginPath(); c.roundRect(0, 0, pw, ph, 4); c.fill(); c.strokeStyle = rgba(color, 0.9); c.lineWidth = 1.2; c.stroke();
      [0.5, 0.72, 0.38, 0.6].forEach((long, i) => { c.fillStyle = rgba(i === 2 ? TONE.lime : color, 0.85); c.fillRect(pw * 0.12, ph * (0.2 + i * 0.18), pw * long, Math.max(1.5, u * 0.05)); });
      c.restore();
    } else if (look.kind === "globe") {
      const r = u * 0.72, cy = base - u * 0.95; this.block(x, base, s * 0.55, u * 0.12, tone); this.glow(x, cy, r * 1.6, r * 1.6, color, 0.4);
      c.strokeStyle = rgba(color, 0.9); c.lineWidth = 1.2; c.beginPath(); c.arc(x, cy, r, 0, TURN); c.stroke(); c.strokeStyle = rgba(color, 0.45);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, cy, Math.abs(Math.cos(k * 0.5 + (i * Math.PI) / 3)) * r, r, 0, 0, TURN); c.stroke(); }
      for (const v of [-0.5, 0, 0.5]) { const q = Math.sqrt(1 - v * v) * r; c.beginPath(); c.ellipse(x, cy + v * r, q, q * 0.2, 0, 0, TURN); c.stroke(); }
    } else {
      this.block(x, base, s, u * 0.62, tone);
      this.glyph(look.glyph ?? "box", x, base - u * 1.35 + (this.still ? 0 : Math.sin(k * 1.8 + x) * u * 0.05), u * 0.92, look.down ? TONE.red : hot > 0.3 ? "#ffffff" : color);
    }
    c.globalAlpha = 1;
    if (look.down) { const q = u * 0.26, cy = base - u * 0.75; this.glow(x, cy, u, u, TONE.red, 0.7); this.line(x - q, cy - q, x + q, cy + q, "#fff", 3); this.line(x + q, cy - q, x - q, cy + q, "#fff", 3); }
    if (this.preview && this.w < 470) return;
    const size = this.narrow || this.preview ? 11 : 13, ly = base + u * 0.62 + size + 2;
    this.text(look.label, x, ly, size, look.ghost ? "dim" : "ink", { plate: true });
    if (look.sub) this.text(look.sub, x, ly + size + 7, size - 1, look.subTone ?? tone, { plate: true });
  }
}
export interface Point { x: number; y: number }
