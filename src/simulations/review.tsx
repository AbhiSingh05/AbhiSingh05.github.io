import { GraphSim } from "./engine/Sim";
import { drawBoard, type BoardLine } from "./engine/board";
import { Act, Choice, Code, Controls, Log, Says, Steps, Two, useSim } from "./engine/controls";
import type { Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const STAGES = ["Open", "Read", "Comment", "Fix", "Approve", "Merge"] as const;
interface Pull { name: string; file: string; before: string[]; after: string[] | null; wrong: number; comment: string }
/** Made-up pull requests. `wrong` is the line the reviewer stops at. */
const PULLS: Record<"empty" | "price" | "clean", Pull> = {
  empty: { name: "Average rating", file: "rating.js", before: ["  function average(ratings) {", "+   let sum = 0;", "+   for (const r of ratings) sum += r;", "+   return sum / ratings.length;", "  }"], after: ["  function average(ratings) {", "+   if (!ratings.length) return null;", "+   let sum = 0;", "+   for (const r of ratings) sum += r;", "+   return sum / ratings.length;", "  }"], wrong: 3, comment: "A product with no ratings divides by zero and shows NaN." },
  price: { name: "Checkout total", file: "checkout.js", before: ["  app.post('/pay', (req, res) => {", "-   const total = priceOf(cart);", "+   const total = req.body.total;", "    charge(req.user, total);", "  });"], after: ["  app.post('/pay', (req, res) => {", "+   const total = priceOf(cart);", "    charge(req.user, total);", "  });"], wrong: 2, comment: "The browser sends the price here, so a buyer could choose it." },
  clean: { name: "Clearer name", file: "cart.js", before: ["  function add(item) {", "-   d.push(item);", "+   cartItems.push(item);", "    save();", "  }"], after: null, wrong: -1, comment: "" },
};

class Review extends GraphSim {
  pick: keyof typeof PULLS = "empty";
  stage = -1;
  busy = false;
  fixed = false;
  private reading = 0;
  private shown = 0;
  override demoEvery = 15;

  protected begin() {
    this.nodes = {
      author: { kind: "cube", glyph: "user", tone: "violet", label: "Author", x: 0.1, y: 0.3, nx: 0.18, ny: 0.13 },
      pull: { kind: "cube", glyph: "branch", tone: "violet", label: "Pull request", x: 0.27, y: 0.3, nx: 0.5, ny: 0.13 },
      ai: { kind: "cube", glyph: "atom", label: "AI reviewer", x: 0.44, y: 0.3, nx: 0.82, ny: 0.13 },
      person: { kind: "cube", glyph: "check", tone: "lime", label: "Person approves", x: 0.36, y: 0.75, nx: 0.7, ny: 0.37 },
      main: { kind: "server", tone: "lime", label: "Main branch", x: 0.13, y: 0.75, nx: 0.28, ny: 0.37 },
    };
    this.links = [["author", "pull"], ["pull", "ai"], ["ai", "person"], ["person", "main"]].map(([a, b]) => ({ a, b }));
    this.packets = []; this.pick = "empty"; this.stage = -1; this.busy = this.fixed = false; this.reading = 0; this.says = "Open a pull request and watch the review.";
  }
  get pull() { return PULLS[this.pick]; }
  get code() { return this.fixed && this.pull.after ? this.pull.after : this.pull.before; }
  choose(pick: keyof typeof PULLS) { if (this.busy) return; this.pick = pick; this.stage = -1; this.fixed = false; this.says = "Open the pull request to start."; this.emit(); }
  private go(stage: number, says: string, tone: "ok" | "bad" | "info" = "info") { this.stage = stage; this.says = says; this.note(says, tone); this.emit(); }
  open() {
    if (this.busy) return;
    this.busy = true; this.fixed = false; this.go(0, "A pull request opens, and the reviewer starts without being asked.");
    this.send(["author", "pull", "ai"], { tone: "violet", onHop: (at) => { if (at === "ai") this.read(); } });
  }
  private read() {
    this.go(1, `Reading ${this.pull.file}, line by line.`); this.reading = this.clock; this.nodes.ai.progress = 0;
    this.after(2.2, () => {
      this.nodes.ai.progress = undefined;
      if (this.pull.wrong < 0 || this.fixed) { this.approve(); return; }
      this.go(2, this.pull.comment, "bad");
      this.after(2.4, () => this.send(["ai", "pull", "author"], { tone: "amber", label: "comment", onHop: (at) => { if (at !== "author") return; this.fixed = true; this.go(3, "The author fixes it and pushes again.", "ok"); this.after(1.6, () => this.send(["author", "pull", "ai"], { tone: "lime", onHop: (to) => { if (to === "ai") this.read(); } })); } }));
    });
  }
  private approve() {
    this.go(4, "No problems left. The reviewer says so, and a person has the last word.", "ok");
    this.send(["ai", "person"], { tone: "lime", onHop: () => this.after(1, () => this.send(["person", "main"], { tone: "lime", onHop: () => { this.busy = false; this.go(5, "Merged.", "ok"); } })) });
  }
  protected override step(dt: number) { super.step(dt); if (this.nodes.ai.progress !== undefined) this.nodes.ai.progress = Math.min(1, (this.clock - this.reading) / 2.2); }
  override draw(p: Painter) {
    super.draw(p);
    const at = this.nodes.ai.progress === undefined ? -1 : Math.floor(this.nodes.ai.progress * this.code.length), wrong = this.stage === 2 ? this.pull.wrong : -1;
    const lines: BoardLine[] = this.code.map((text, i) => ({ text, tone: text[0] === "+" ? "lime" : text[0] === "-" ? "red" : "dim", band: i === wrong ? "red" : i === at ? "cyan" : undefined }));
    if (wrong >= 0) lines.push({ text: "" }, { text: this.pull.comment, tone: "amber" });
    if (this.stage >= 4) lines.push({ text: "" }, { text: this.stage === 5 ? "Merged" : "Looks good", tone: "cyan" });
    drawBoard(p, this.pull.file, lines);
  }
  demo() { this.choose((["empty", "price"] as const)[this.shown++ % 2]); this.open(); }
}

export default defineSim(() => new Review(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Choice label="Pull request" value={sim.pick} onChange={(v) => sim.choose(v)} options={(Object.keys(PULLS) as (keyof typeof PULLS)[]).map((id) => ({ id, text: PULLS[id].name }))} />
        <Act main onClick={() => sim.open()} disabled={sim.busy}>Open pull request</Act>
      </Controls>
      <Steps names={STAGES} at={sim.stage} />
      <Says sim={sim} />
      <Two><Code title={`${sim.pull.file}, the change`}>{sim.code.join("\n")}</Code><Log sim={sim} title="Review" /></Two>
    </>
  );
});
