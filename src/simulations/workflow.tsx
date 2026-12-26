import { GraphSim } from "./engine/Sim";
import { Act, Choice, Controls, Log, Says, Stat, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

type Part = "small" | "text" | "scan";
const PARTS: Part[] = ["small", "text", "scan"];
const NAMES: Record<Part, string> = { small: "Make a thumbnail", text: "Read the text", scan: "Scan for viruses" };

class Workflow extends GraphSim {
  fail: Part | "none" = "none";
  busy = false;
  stored = 0;
  retries = 0;
  private from: Record<string, number> = {};
  override demoEvery = 11;

  protected begin() {
    this.nodes = {
      upload: { kind: "screen", label: "Upload", x: 0.08, y: 0.53, nx: 0.25, ny: 0.13 },
      check: { kind: "cube", glyph: "check", label: "Check file", x: 0.27, y: 0.53, nx: 0.72, ny: 0.13 },
      small: { kind: "cube", glyph: "box", tone: "violet", label: "Thumbnail", x: 0.49, y: 0.2, nx: 0.18, ny: 0.42 },
      text: { kind: "cube", glyph: "braces", tone: "violet", label: "Read text", x: 0.49, y: 0.53, nx: 0.5, ny: 0.42 },
      scan: { kind: "cube", glyph: "shield", tone: "violet", label: "Virus scan", x: 0.49, y: 0.83, nx: 0.82, ny: 0.42 },
      join: { kind: "cube", glyph: "branch", label: "Combine", x: 0.71, y: 0.53, nx: 0.5, ny: 0.67 },
      store: { kind: "db", tone: "lime", label: "Storage", x: 0.91, y: 0.53, nx: 0.5, ny: 0.89 },
    };
    this.links = [{ a: "upload", b: "check" }, ...PARTS.flatMap((x) => [{ a: "check", b: x }, { a: x, b: "join" }]), { a: "join", b: "store" }];
    this.packets = []; this.fail = "none"; this.busy = false; this.stored = this.retries = 0; this.from = {}; this.says = "Upload a file and follow it through the steps.";
  }
  setFail(fail: Part | "none") { this.fail = fail; this.emit(); }
  private work(id: string, takes: number, then: () => void) { this.from[id] = this.clock; this.nodes[id].progress = 0; this.after(takes, () => { delete this.from[id]; this.nodes[id].progress = undefined; then(); }); this.takes[id] = takes; }
  private takes: Record<string, number> = {};
  run() {
    if (this.busy) return;
    this.busy = true; const failing = this.fail; let ready = 0; this.note("File uploaded, workflow started"); this.says = "The upload itself starts the workflow."; this.emit();
    const part = (x: Part, again: boolean) => this.work(x, again ? 1 : 1.1 + PARTS.indexOf(x) * 0.4, () => {
      if (x === failing && !again) {
        this.nodes[x].down = true; this.retries++; this.note(`${NAMES[x]} failed, trying again`, "bad"); this.says = `${NAMES[x]} failed. Only that step runs again, the others keep their results.`; this.emit();
        this.after(1.6, () => { this.nodes[x].down = false; part(x, true); }); return;
      }
      this.note(`${NAMES[x]}: done`, "ok"); this.emit();
      this.send([x, "join"], { tone: "lime", onHop: () => { if (++ready < 3) { this.nodes.join.sub = `${ready} of 3`; return; } this.nodes.join.sub = "3 of 3"; this.says = "All three results are in, so they can be combined."; this.emit(); this.work("join", 0.8, () => this.send(["join", "store"], { tone: "lime", onHop: () => { this.busy = false; this.stored++; this.nodes.join.sub = undefined; this.note("Stored", "ok"); this.says = "Stored. Nothing was running before the upload, and nothing is running now."; this.emit(); } })); } });
    });
    this.send(["upload", "check"], { onHop: () => this.work("check", 0.7, () => { this.says = "The file is fine. Three jobs start side by side."; this.emit(); for (const x of PARTS) this.send(["check", x], { tone: "violet", onHop: () => part(x, false) }); }) });
  }
  protected override step(dt: number) { super.step(dt); for (const [id, from] of Object.entries(this.from)) this.nodes[id].progress = Math.min(1, (this.clock - from) / this.takes[id]); }
  demo() { this.setFail("text"); this.run(); }
}

export default defineSim(() => new Workflow(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Act main onClick={() => sim.run()} disabled={sim.busy}>Upload a file</Act>
        <Choice label="Make one step fail" value={sim.fail} onChange={(v) => sim.setFail(v)} options={[{ id: "none", text: "None" }, ...PARTS.map((id) => ({ id, text: NAMES[id] }))]} />
        <Stat value={sim.stored} label="stored" /><Stat value={sim.retries} label="tried again" tone="text-warn" />
      </Controls>
      <Says sim={sim} />
      <Log sim={sim} title="Workflow" />
    </>
  );
});
