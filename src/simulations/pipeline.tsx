import { GraphSim } from "./engine/Sim";
import { Act, Choice, Controls, Log, Says, Stat, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

type Stage = "build" | "test" | "deploy";
const ORDER = ["commit", "github", "build", "test", "deploy", "prod"] as const;
const TAKES: Record<Stage, number> = { build: 1.6, test: 2, deploy: 1.5 };
const LINES: Record<Stage, { ok: string; bad: string; why: string }> = {
  build: { ok: "Build finished, bundle created", bad: "Build failed: cannot resolve ‘./Cart’", why: "The build failed, so nothing was tested or released." },
  test: { ok: "All tests passed", bad: "Test failed: total is wrong when the cart is empty", why: "A test caught the mistake before it reached anyone." },
  deploy: { ok: "New version answers health checks", bad: "Health check failed, rolling back", why: "The new version was unhealthy, so the pipeline rolled back." },
};

class Pipeline extends GraphSim {
  breakAt: Stage | "none" = "none";
  running = false;
  live = 1;
  next = 2;
  released = 0;
  stopped = 0;
  private working: { stage: Stage; from: number } | null = null;
  override demoEvery = 13;

  protected begin() {
    this.nodes = {
      commit: { kind: "cube", glyph: "commit", tone: "violet", label: "Code commit", x: 0.085, y: 0.48, nx: 0.27, ny: 0.12 },
      github: { kind: "cube", glyph: "branch", tone: "violet", label: "GitHub", x: 0.25, y: 0.48, nx: 0.73, ny: 0.25 },
      build: { kind: "cube", glyph: "hammer", label: "Build", x: 0.415, y: 0.48, nx: 0.27, ny: 0.41 },
      test: { kind: "cube", glyph: "check", label: "Testing", x: 0.58, y: 0.48, nx: 0.73, ny: 0.55 },
      deploy: { kind: "cube", glyph: "rocket", label: "Deployment", x: 0.745, y: 0.48, nx: 0.27, ny: 0.7 },
      prod: { kind: "server", tone: "lime", label: "Production", sub: "v1 live", x: 0.912, y: 0.48, nx: 0.73, ny: 0.83 },
    };
    this.links = ORDER.slice(1).map((b, i) => ({ a: ORDER[i], b }));
    this.packets = []; this.breakAt = "none"; this.running = false; this.live = 1; this.next = 2; this.released = this.stopped = 0; this.working = null;
    this.says = "Push a commit to start the pipeline.";
  }
  setBreak(v: Stage | "none") { this.breakAt = v; this.emit(); }
  push() {
    if (this.running) return;
    this.running = true; const v = `v${this.next}`;
    for (const s of ["build", "test", "deploy"] as const) Object.assign(this.nodes[s], { down: false, progress: undefined, sub: "Waiting", subTone: "dim" });
    this.note(`git push: ${v}`); this.says = `${v} is pushed. GitHub starts the workflow.`; this.emit();
    this.send(["commit", "github", "build"], { tone: "violet", label: v, onHop: (at) => { if (at === "build") this.work("build", this.breakAt); } });
  }
  private work(stage: Stage, breakAt: Stage | "none") {
    const n = this.nodes[stage]; this.working = { stage, from: this.clock }; n.progress = 0; n.sub = "Running"; n.subTone = "cyan"; this.note(`${n.label} started`); this.says = `${n.label} is running.`; this.emit();
    this.after(TAKES[stage], () => {
      this.working = null; const v = `v${this.next}`;
      if (breakAt === stage) {
        Object.assign(n, { down: true, sub: "Failed", subTone: "red" }); this.note(LINES[stage].bad, "bad"); this.stopped++; this.next++;
        this.says = `${LINES[stage].why} Production still runs v${this.live}.`; this.running = false; this.emit(); return;
      }
      n.progress = 1; n.sub = "Passed"; n.subTone = "lime"; this.note(LINES[stage].ok, "ok");
      const to = ORDER[ORDER.indexOf(stage) + 1];
      this.send([stage, to], { tone: "lime", label: v, onHop: () => {
        if (to !== "prod") { this.work(to as Stage, breakAt); return; }
        this.live = this.next++; this.released++; this.nodes.prod.sub = `${v} live`; this.note(`${v} is live`, "ok"); this.says = `${v} passed every stage and is now in production.`; this.running = false; this.emit();
      } });
      this.emit();
    });
  }
  protected override step(dt: number) { super.step(dt); if (this.working) this.nodes[this.working.stage].progress = Math.min(1, (this.clock - this.working.from) / TAKES[this.working.stage]); }
  demo() { this.setBreak("none"); this.push(); }
}

export default defineSim(() => new Pipeline(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Act main onClick={() => sim.push()} disabled={sim.running}>Push a commit</Act>
        <Choice label="Break" value={sim.breakAt} onChange={(v) => sim.setBreak(v)} options={[{ id: "none", text: "Nothing" }, { id: "build", text: "The build" }, { id: "test", text: "A test" }, { id: "deploy", text: "The deployment" }]} />
        <Stat value={`v${sim.live}`} label="in production" /><Stat value={sim.released} label="released" tone="text-ink" /><Stat value={sim.stopped} label="stopped" tone="text-warn" />
      </Controls>
      <Says sim={sim} />
      <Log sim={sim} title="Pipeline output" />
    </>
  );
});
