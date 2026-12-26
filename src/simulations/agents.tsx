import { GraphSim } from "./engine/Sim";
import { Act, Controls, Log, Says, Stat, Toggle, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

type Agent = "security" | "tests" | "style";
const AGENTS: Agent[] = ["security", "tests", "style"];
const CHANGES = {
  good: { name: "Clean change", agent: null, found: "", fix: "", harm: "" },
  leak: { name: "Password in code", agent: "security", found: "The security agent found a password written into the code.", fix: "The password moves to a secret store.", harm: "A password is now public in the main branch." },
  untested: { name: "No test", agent: "tests", found: "The test agent sees a new function that nothing tests.", fix: "A test for the new function is added.", harm: "A function nobody tested is now in the main branch." },
  messy: { name: "Copied code", agent: "style", found: "The quality agent sees the same twenty lines in two places.", fix: "Both places now share one function.", harm: "The same code now has to be changed twice, forever." },
} as const;
type Change = keyof typeof CHANGES;

class Agents extends GraphSim {
  on = true;
  busy = false;
  merged = 0;
  caught = 0;
  private shown = 0;
  private looking = 0;
  override demoEvery = 12;

  protected begin() {
    this.nodes = {
      change: { kind: "cube", glyph: "commit", tone: "violet", label: "Change", x: 0.1, y: 0.53, nx: 0.5, ny: 0.13 },
      security: { kind: "cube", glyph: "shield", label: "Security agent", x: 0.42, y: 0.2, nx: 0.18, ny: 0.42 },
      tests: { kind: "cube", glyph: "check", label: "Test agent", x: 0.42, y: 0.53, nx: 0.5, ny: 0.42 },
      style: { kind: "cube", glyph: "braces", label: "Quality agent", x: 0.42, y: 0.83, nx: 0.82, ny: 0.42 },
      gate: { kind: "cube", glyph: "user", tone: "lime", label: "Person decides", x: 0.68, y: 0.53, nx: 0.5, ny: 0.67 },
      main: { kind: "server", tone: "lime", label: "Main branch", x: 0.9, y: 0.53, nx: 0.5, ny: 0.89 },
    };
    this.links = [...AGENTS.flatMap((a) => [{ a: "change", b: a }, { a, b: "gate" }]), { a: "gate", b: "main" }];
    this.packets = []; this.on = true; this.busy = false; this.merged = this.caught = this.looking = 0;
    this.says = "Three agents wait for a change. Send one, good or bad.";
  }
  setOn(on: boolean) { this.on = on; for (const a of AGENTS) this.nodes[a].ghost = !on; this.says = on ? "The agents are back at work." : "The agents are off. Only a tired person is left to notice."; this.emit(); }
  submit(id: Change) {
    if (this.busy) return;
    this.busy = true; this.nodes.main.down = false; this.note(`Change: ${CHANGES[id].name}`); this.round(id);
  }
  private round(id: Change, fixed = false) {
    const c = CHANGES[id], bad = c.agent !== null && !fixed; this.says = fixed ? "Fixed, and checked again by all three." : this.on ? "All three agents read the change at the same time." : "Nobody checks the change."; this.emit();
    let passed = 0, stopped = false;
    for (const a of AGENTS) this.send(["change", a], { tone: bad ? "red" : "cyan", onHop: () => {
      const go = () => this.send([a, "gate"], { tone: bad && !this.on ? "red" : "lime", onHop: () => { if (++passed === 3 && !stopped) this.release(id, bad); } });
      if (!this.on) { go(); return; }
      this.nodes[a].progress = 0; this.looking = this.clock;
      this.after(1.3, () => {
        this.nodes[a].progress = undefined;
        if (!bad || c.agent !== a) { go(); return; }
        stopped = true; this.nodes[a].down = true; this.caught++; this.note(c.found, "bad"); this.says = c.found; this.emit();
        this.after(1.5, () => this.send([a, "change"], { tone: "amber", label: "please fix", onHop: () => { this.nodes[a].down = false; this.note(c.fix, "ok"); this.says = c.fix; this.emit(); this.after(1.2, () => this.round(id, true)); } }));
      });
    } });
  }
  private release(id: Change, bad: boolean) {
    this.send(["gate", "main"], { tone: bad ? "red" : "lime", onHop: () => {
      this.busy = false; this.merged++; this.nodes.main.down = bad;
      this.says = bad ? CHANGES[id].harm : "All three agree and a person approves. The change is in."; this.note(this.says, bad ? "bad" : "ok"); this.emit();
    } });
  }
  protected override step(dt: number) { super.step(dt); for (const a of AGENTS) if (this.nodes[a].progress !== undefined) this.nodes[a].progress = Math.min(1, (this.clock - this.looking) / 1.3); }
  demo() { this.submit((["leak", "untested", "messy"] as const)[this.shown++ % 3]); }
}

export default defineSim(() => new Agents(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>{(Object.keys(CHANGES) as Change[]).map((id) => <Act key={id} main={id === "good"} disabled={sim.busy} onClick={() => sim.submit(id)}>{CHANGES[id].name}</Act>)}</Controls>
      <Controls><Toggle label="Agents on" on={sim.on} onChange={(on) => { if (!sim.busy) sim.setOn(on); }} /><Stat value={sim.caught} label="caught" /><Stat value={sim.merged} label="merged" tone="text-ink" /></Controls>
      <Says sim={sim} />
      <Log sim={sim} title="What the agents said" />
    </>
  );
});
