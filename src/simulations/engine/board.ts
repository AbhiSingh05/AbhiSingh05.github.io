import type { Painter, Tone } from "./painter";

export interface BoardLine { text: string; tone?: Tone; /** Draws a coloured band behind the line. */ band?: Tone }

/** A screen beside the machines that shows lines of text. At card size the words become bars. */
export function drawBoard(p: Painter, title: string, lines: BoardLine[], box = p.narrow ? { x: 0.05, y: 0.5, w: 0.9, h: 0.485 } : { x: 0.53, y: 0.08, w: 0.44, h: 0.84 }) {
  const c = p.ctx, x = box.x * p.w, y = box.y * p.h, w = box.w * p.w, h = box.h * p.h, small = p.preview, size = p.narrow ? 11 : Math.min(13, Math.max(11, p.w / 72)), row = small ? h / 9 : size * (p.narrow ? 1.6 : 1.75), left = x + (small ? 8 : 14);
  c.fillStyle = "rgb(7 11 38 / .92)"; c.strokeStyle = "rgb(150 164 255 / .45)"; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip();
  c.fillStyle = "rgb(120 136 255 / .16)"; c.fillRect(x, y, w, row * 1.25);
  if (small) { c.fillStyle = "rgb(200 208 255 / .7)"; c.fillRect(left, y + row * 0.5, w * 0.4, 3); } else p.text(title, left, y + row * 0.85, size, "ink", { align: "left" });
  let at = y + row * (small ? 1.9 : 2.15);
  const colours: Record<Tone, string> = { cyan: "#3fe9ff", violet: "#a08eff", lime: "#c6ff4a", red: "#ff7a90", amber: "#ffc24a", ink: "#eef0ff", dim: "#a3addf" };
  for (const l of lines) {
    if (p.narrow && !l.text) { at += row * 0.4; continue; }
    const colour = colours[l.tone ?? "dim"];
    if (small) { if (l.text) { c.globalAlpha = 0.85; c.fillStyle = colour; c.fillRect(left, at, Math.min(w - 16, l.text.length * w * 0.022), 3); c.globalAlpha = 1; } at += row * 0.8; continue; }
    c.font = `600 ${size}px ui-monospace, Menlo, Consolas, monospace`; c.textAlign = "left";
    const rows: string[] = []; let line = "";
    // Leading spaces matter in code, so only lines that are too long are taken apart.
    if (c.measureText(l.text).width <= w - 28) rows.push(l.text);
    else { for (const word of l.text.split(" ")) { const next = line ? `${line} ${word}` : word; if (line && c.measureText(next).width > w - 28) { rows.push(line); line = word; } else line = next; } rows.push(line); }
    if (l.band) { c.globalAlpha = 0.16; c.fillStyle = colours[l.band]; c.fillRect(x, at - size * 1.15, w, row * rows.length); c.globalAlpha = 1; }
    c.fillStyle = colour; for (const r of rows) { c.fillText(r, left, at); at += row; }
  }
  c.restore();
}
