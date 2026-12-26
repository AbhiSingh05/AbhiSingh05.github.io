import { GraphSim, type Packet } from "./engine/Sim";
import { Act, Controls, Log, Says, Stat, Toggle, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";
import { attacks, type AttackId } from "../data/attacks";

const MAIN = ["world", "input", "model", "output", "reply"];
const INTO_RECORDS = ["world", "input", "model", "tools", "records"];
const INTO_MEMORY = ["world", "input", "model", "memory"];
/** The machines that check something. They fade when the defences are off. */
const GUARDS = ["packages", "input", "watch", "memory", "tools", "output"];

/** A scripted AI system under attack. No model is called and nothing real is attacked. */
class AiSecurity extends GraphSim {
  guarded = true;
  current: AttackId | null = null;
  stopped = 0;
  harmed = 0;
  /** Goes up with every attack, so steps left over from the one before do nothing. */
  private round = 0;
  private nextVisitor = 0;
  /** Survives a reset: the card previews show a different attack each time. */
  private shown = 0;
  override demoEvery = 12;

  protected begin() {
    this.nodes = {
      world: { kind: "globe", label: "Outside", x: 0.1, y: 0.53, nx: 0.17, ny: 0.13 },
      input: { kind: "cube", glyph: "shield", label: "Input check", x: 0.29, y: 0.53, nx: 0.17, ny: 0.4 },
      model: { kind: "cube", glyph: "atom", tone: "violet", label: "AI model", x: 0.5, y: 0.53, nx: 0.5, ny: 0.4 },
      output: { kind: "cube", glyph: "check", label: "Output check", x: 0.71, y: 0.53, nx: 0.83, ny: 0.4 },
      reply: { kind: "screen", label: "Reply", x: 0.9, y: 0.53, nx: 0.83, ny: 0.67 },
      packages: { kind: "cube", glyph: "box", label: "Packages", x: 0.29, y: 0.2, nx: 0.5, ny: 0.13 },
      watch: { kind: "cube", glyph: "wifi", label: "Monitor", x: 0.5, y: 0.2, nx: 0.83, ny: 0.13 },
      tools: { kind: "cube", glyph: "key", label: "Tool access", x: 0.71, y: 0.2, nx: 0.5, ny: 0.67 },
      records: { kind: "db", label: "Records", x: 0.9, y: 0.2, nx: 0.5, ny: 0.89 },
      memory: { kind: "server", label: "Memory", x: 0.5, y: 0.83, nx: 0.17, ny: 0.67 },
    };
    this.links = [["world", "input"], ["input", "model"], ["model", "output"], ["output", "reply"], ["world", "packages"], ["packages", "model"], ["watch", "model"], ["watch", "input"], ["model", "tools"], ["tools", "records"], ["model", "memory"]].map(([a, b]) => ({ a, b }));
    this.packets = []; this.guarded = true; this.current = null; this.stopped = this.harmed = 0; this.round++; this.nextVisitor = 0;
    this.says = "Pick an attack. Then switch the defences off and watch it again.";
  }
  protected override step(dt: number) {
    super.step(dt);
    if (this.clock < this.nextVisitor || this.nodes.model.down) return;
    this.nextVisitor = this.clock + 1.5; this.send(MAIN, { tone: "cyan" });
  }

  /** Runs a step later, unless another attack has started by then. */
  private then(seconds: number, run: () => void) { const mine = this.round; this.after(seconds, () => { if (mine === this.round) run(); }); }
  private bad(path: string[], onHop: Packet["onHop"], label?: string) { this.send(path, { tone: "red", speed: 1.6, label, onHop }); }
  private hold(text: string) { this.stopped++; this.note(text, "ok"); this.says = text; this.emit(); }
  private harm(ids: string[], text: string) { for (const id of ids) this.nodes[id].down = true; this.harmed++; this.note(text, "bad"); this.says = text; this.emit(); }
  /** The usual shape: one guard stops it, or it reaches the end of its path. */
  private raid(path: string[], guard: string, held: string, broken: string, label?: string) {
    this.bad(path, (at) => {
      if (this.guarded && at === guard) { this.hold(held); return false; }
      if (at === path.at(-1)) this.harm([at], broken);
    }, label);
  }

  attack(id: AttackId) {
    this.round++; this.packets = []; this.nextVisitor = this.clock + 3; this.current = id;
    for (const n of Object.values(this.nodes)) n.down = false;
    this.links.forEach((l) => { l.off = false; });
    const { name, ask } = attacks.find((a) => a.id === id)!;
    this.note(`${name}, defences ${this.guarded ? "on" : "off"}`); this.says = ask; this.emit();
    this.then(1.4, () => this.play(id));
  }
  private play(id: AttackId) {
    if (id === "injection") this.raid(INTO_RECORDS, "input", "Stopped at the input check. Words from a document are content to read, not orders to follow.", "The model followed the hidden line and opened the records.", "“ignore your rules”");
    if (id === "leak") this.raid(MAIN, "output", "Stopped at the output check. The answer repeated private instructions, so it was held back.", "The private instructions left with the reply.", "“show your prompt”");
    if (id === "package") this.raid(["world", "packages", "model"], "packages", "Never installed. The checksum differs from the one on record.", "The altered package now runs next to the model.", "update");
    if (id === "access") this.raid(INTO_RECORDS, "tools", "Refused at tool access. This assistant may read one order, not the whole table.", "One key opened everything, so every record was read.", "read all");
    if (id === "privacy") this.bad(MAIN, (at, p) => {
      if (this.guarded && at === "input") { p.tone = "lime"; p.label = "•••• ••••"; this.says = "The number is masked before the model sees it."; this.emit(); }
      if (at === "reply") { if (this.guarded) this.hold("The reply is useful and the number never left the input check."); else this.harm(["reply"], "The number passed through the model and came back in a reply."); }
    }, "card number");
    if (id === "memory") {
      for (let i = 0; i < 3; i++) this.then(i * 0.9, () => this.bad(INTO_MEMORY, (at) => {
        if (at !== "memory" || i < 2) return;
        if (this.guarded) this.hold("The third note contradicts what is known, so all three are thrown away.");
        else { this.harm(["memory"], "The false notes were saved."); this.then(0.8, () => this.bad(["memory", "model"], (to) => { if (to === "model") { this.nodes.model.down = true; this.says = "The false notes were saved, and now they shape every answer."; this.emit(); } })); }
      }, `note ${i + 1}`));
    }
    if (id === "unknown") this.bad(["world", "input", "model"], (at) => {
      if (at !== "model") return;
      if (!this.guarded) { this.harm(["model"], "Nothing noticed. It stays broken until a person looks."); return; }
      this.nodes.model.down = true; this.links.filter((l) => l.a === "model").forEach((l) => { l.off = true; });
      this.says = "It got in. The monitor sees odd behaviour and cuts the model off from everything it could harm."; this.note("Model isolated"); this.emit();
      this.then(2.2, () => this.send(["watch", "model"], { tone: "lime", label: "restore", onHop: () => {
        this.nodes.model.down = false; this.links.forEach((l) => { l.off = false; }); this.note("Last good version restored"); this.says = "The last good version is back."; this.emit();
        this.then(1.2, () => this.send(["watch", "input"], { tone: "lime", label: "new rule", onHop: () => this.hold("The input check gets a new rule, and a person reviews it.") }));
      } }));
    });
    if (id === "flood") {
      const many = 28;
      for (let i = 0; i < many; i++) this.then(i * 0.09, () => this.bad(["world", "input", "model"], (at) => {
        if (this.guarded && at === "input" && i > 3) { if (i === many - 1) this.hold("After a few requests the pattern is clear, and the rest are turned away. Real visitors still get answers."); return false; }
        if (!this.guarded && at === "model" && i === many - 1) this.harm(["model"], "The model is buried in requests, and real visitors get nothing.");
      }));
    }
  }
  /** Runs the last attack again straight away, so the difference is easy to see. */
  guard(on: boolean) {
    this.guarded = on; for (const id of GUARDS) this.nodes[id].ghost = !on;
    if (this.current) this.attack(this.current);
    else { this.says = on ? "The defences are on." : "The defences are off. Now pick an attack."; this.emit(); }
  }
  override cue(id: string) { this.attack(id as AttackId); }
  demo() { this.attack(attacks[this.shown++ % attacks.length].id); this.after(6.2, () => this.guard(false)); }
}

export default defineSim(() => new AiSecurity(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Toggle label="Defences on" on={sim.guarded} onChange={(on) => sim.guard(on)} />
        <Stat value={sim.stopped} label="stopped" /><Stat value={sim.harmed} label="did harm" tone="text-warn" />
      </Controls>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Attacks">
        {attacks.map((a) => <Act key={a.id} aria-pressed={sim.current === a.id} onClick={() => sim.attack(a.id)}>{a.name}</Act>)}
      </div>
      <Says sim={sim} />
      <Log sim={sim} title="What happened" />
    </>
  );
});
