import { useState } from "react";
import { Sim } from "./engine/Sim";
import { drawBoard, type BoardLine } from "./engine/board";
import { Act, Controls, Log, Says, Steps, useSim } from "./engine/controls";
import { TONE, type Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const STAGES = ["Ask", "Search", "Keep the best", "Answer with source"] as const;
/** The handbook of a library that does not exist. x and y put passages on one subject close together. */
const PASSAGES = [
  { from: "Opening hours", text: "The library is open from 9 am to 8 pm on weekdays.", x: 0.2, y: 0.2 },
  { from: "Opening hours", text: "On Saturday the library closes at 2 pm, and on Sunday it stays closed.", x: 0.3, y: 0.3 },
  { from: "Opening hours", text: "During exams the reading room stays open until midnight.", x: 0.17, y: 0.38 },
  { from: "Borrowing", text: "Students can borrow four books at a time for 14 days.", x: 0.72, y: 0.18 },
  { from: "Borrowing", text: "A book can be renewed twice unless somebody has reserved it.", x: 0.84, y: 0.28 },
  { from: "Borrowing", text: "Reference books and magazines cannot be taken home.", x: 0.68, y: 0.36 },
  { from: "Fines", text: "A late book costs 2 rupees for each day.", x: 0.76, y: 0.68 },
  { from: "Fines", text: "If you lose a book, you pay its price or bring a new copy.", x: 0.86, y: 0.8 },
  { from: "Computers", text: "The computer room has 30 computers, and printing costs 3 rupees a page.", x: 0.24, y: 0.7 },
  { from: "Computers", text: "The wifi password is printed on the back of your library card.", x: 0.16, y: 0.84 },
  { from: "Membership", text: "To get a library card, bring your college ID and one photo.", x: 0.42, y: 0.84 },
];
const SKIP = new Set("a an the is are be to of on in at for and or it its if i my me you your we do does can could how what when where which who long many much from with by there have has this that was will would should".split(" "));
const SAME: Record<string, string> = { fine: "late", overdue: "late", penalty: "late", lost: "lose", print: "printing", printer: "printing", internet: "wifi", exam: "exams", timing: "open", hour: "open", opening: "open", close: "closed", closes: "closed", renew: "renewed", member: "card", membership: "card" };
const wordsOf = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !SKIP.has(w)).map((w) => SAME[w] ?? w).map((w) => SAME[w.replace(/s$/, "")] ?? w.replace(/s$/, ""));
const BAGS = PASSAGES.map((p) => new Set(wordsOf(p.text)));
/** Rare words count for more than words found in every passage. */
const weight = (w: string) => { const n = BAGS.filter((b) => b.has(w)).length; return n ? Math.log(1 + PASSAGES.length / n) : 0; };
const search = (q: string) => { const words = [...new Set(wordsOf(q))]; return BAGS.map((b, i) => ({ i, score: words.reduce((sum, w) => sum + (b.has(w) ? weight(w) : 0), 0) })).filter((s) => s.score > 0.9).sort((a, b) => b.score - a.score).slice(0, 3); };
export const QUESTIONS = ["How many books can I borrow?", "What does a late book cost?", "Is it open on Sunday?", "Is there a swimming pool?"];

class Rag extends Sim {
  question = "";
  stage = -1;
  busy = false;
  best: { i: number; score: number }[] = [];
  private since = 0;
  private shown = 0;
  override demoEvery = 10;

  protected begin() { this.question = ""; this.stage = -1; this.best = []; this.busy = false; this.since = 0; this.says = "Ask the handbook of a made-up library something."; }
  private go(stage: number, says: string, tone: "ok" | "bad" | "info" = "info") { this.stage = stage; this.since = this.clock; this.says = says; this.emit(); if (stage === 3) this.note(says, tone); }
  ask(question: string) {
    const q = question.trim().slice(0, 90); if (this.busy || !q) return;
    this.question = q; this.best = []; this.busy = true; this.note(`Question: ${q}`); this.go(0, "The question joins the map of passages.");
    this.after(1.4, () => { this.best = search(q); this.go(1, `Comparing it with all ${PASSAGES.length} passages.`); });
    this.after(3.4, () => this.go(2, this.best.length ? `${this.best.length === 1 ? "One passage is" : `${this.best.length} passages are`} close enough to be useful.` : "No passage is close enough."));
    this.after(5.2, () => { this.busy = false; const top = this.best[0]; if (top) this.go(3, `${PASSAGES[top.i].text} Source: ${PASSAGES[top.i].from}.`, "ok"); else this.go(3, "The handbook does not say. An honest answer beats a guess.", "bad"); });
  }
  protected step() { /* the clock is enough */ }
  draw(p: Painter) {
    const c = p.ctx, w = p.narrow ? p.w * 0.9 : p.w * 0.45, h = p.narrow ? p.h * 0.46 : p.h * 0.84, x0 = p.w * 0.04, y0 = p.narrow ? p.h * 0.03 : p.h * 0.08, at = (i: number) => ({ x: x0 + PASSAGES[i].x * w, y: y0 + PASSAGES[i].y * h }), age = this.clock - this.since, r = p.preview ? 3 : 5;
    const near = this.best.slice(0, 1).map((b) => at(b.i))[0], start = { x: x0 + w * 0.5, y: y0 + h * 0.5 }, slide = this.stage < 1 || !near ? 0 : this.stage > 1 ? 1 : Math.min(1, age / 1.6), q = near ? { x: start.x + (near.x - start.x) * slide * 0.7, y: start.y + (near.y - start.y) * slide * 0.7 } : start;
    // small dots give each passage a neighbourhood
    PASSAGES.forEach((_, i) => { const a = at(i); for (let k = 0; k < 14; k++) { const t = k * 2.4 + i, d = (0.018 + 0.006 * k) * w; c.fillStyle = "rgb(150 160 255 / .35)"; c.fillRect(a.x + Math.cos(t + this.clock * 0.08) * d, a.y + Math.sin(t + this.clock * 0.08) * d, 1.6, 1.6); } });
    if (this.stage === 1) { c.strokeStyle = TONE.cyan; c.globalAlpha = Math.max(0, 1 - age / 1.9); c.lineWidth = 1.5; c.beginPath(); c.arc(q.x, q.y, Math.min(w, h) * 0.7 * (age / 1.9), 0, 7); c.stroke(); c.globalAlpha = 1; }
    const kept = this.stage >= 2 ? this.best : [];
    for (const b of kept) { const a = at(b.i); p.cable(q, a, b === this.best[0] ? "lime" : "cyan"); }
    PASSAGES.forEach((s, i) => { const a = at(i), rank = kept.findIndex((b) => b.i === i); p.bead(a.x, a.y, rank === 0 ? r * 1.5 : r, rank === 0 ? "lime" : rank > 0 ? "cyan" : "violet"); if (!p.preview && !p.narrow && rank >= 0) p.text(s.from, a.x, a.y + 24, 12, "ink", { plate: true }); });
    if (this.stage >= 0) { p.bead(q.x, q.y, r * 1.7, "amber"); if (!p.preview) p.text("Question", q.x, q.y - 16, 12, "amber", { plate: true }); }
    const lines: BoardLine[] = [{ text: this.question || "Ask a question.", tone: "ink" }, { text: "" }];
    if (this.stage >= 2) for (const b of this.best) lines.push({ text: `${b.score.toFixed(1)}  ${PASSAGES[b.i].from}`, tone: b === this.best[0] ? "lime" : "dim" });
    if (this.stage === 3) { const top = this.best[0]; lines.push({ text: "" }, { text: top ? PASSAGES[top.i].text : "The handbook does not say.", tone: "cyan" }); if (top) lines.push({ text: `Source: ${PASSAGES[top.i].from}`, tone: "amber" }); }
    drawBoard(p, "Library handbook", lines);
  }
  demo() { this.ask(QUESTIONS[this.shown++ % 3]); }
}

export default defineSim(() => new Rag(), ({ sim }) => {
  useSim(sim);
  const [text, setText] = useState("");
  return (
    <>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); sim.ask(text); }}>
        <label className="min-w-0 flex-1 basis-60 font-medium">Your question<input className="field mt-1 w-full" value={text} maxLength={90} onChange={(e) => setText(e.target.value)} placeholder="How do I get a library card?" /></label>
        <button type="submit" className="btn btn-small btn-main" disabled={sim.busy || !text.trim()}>Ask</button>
      </form>
      <Controls>{QUESTIONS.map((q) => <Act key={q} disabled={sim.busy} onClick={() => sim.ask(q)}>{q}</Act>)}</Controls>
      <Steps names={STAGES} at={sim.stage} />
      <Says sim={sim} />
      <Log sim={sim} title="Questions and answers" />
    </>
  );
});
