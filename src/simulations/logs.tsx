import { GraphSim } from "./engine/Sim";
import { drawBoard, type BoardLine } from "./engine/board";
import { Act, Choice, Code, Controls, Log, Says, Steps, Two, useSim } from "./engine/controls";
import type { Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

const STAGES = ["Collect", "Group", "Explain", "Ticket", "Tell the team"] as const;
type Night = "pool" | "disk" | "quiet";
const NIGHTS: Record<Night, { name: string; bad: string | null; lines: string[]; group: string; level: string; cause: string; ticket: string }> = {
  pool: { name: "Payments fail", bad: "pay", lines: ["02:10 shop   order saved", "02:11 pay    no free connection", "02:11 search ok in 40 ms", "02:12 pay    no free connection", "02:12 shop   payment timed out", "02:13 pay    no free connection"], group: "4 of 6 lines are one problem: payments cannot reach the database.", level: "Urgent", cause: "Likely cause: connections are opened and never given back.", ticket: "Payments: connections not returned" },
  disk: { name: "Disk filling up", bad: "search", lines: ["03:20 shop   order saved", "03:21 search disk 91% full", "03:25 pay    paid", "03:31 search disk 93% full", "03:38 shop   order saved", "03:41 search disk 95% full"], group: "3 of 6 lines are one warning, and the number keeps rising.", level: "Soon", cause: "Likely cause: old index files are never deleted.", ticket: "Search: clean up old index files" },
  quiet: { name: "A quiet night", bad: null, lines: ["01:05 shop   order saved", "01:09 pay    paid", "01:12 search ok in 38 ms", "01:20 pay    retried once, paid", "01:26 shop   order saved", "01:31 search ok in 41 ms"], group: "One retry, and it worked. Nothing else stands out.", level: "Fine", cause: "", ticket: "" },
};

class Logs extends GraphSim {
  night: Night = "pool";
  stage = -1;
  busy = false;
  seen = 0;
  private shown = 0;
  override demoEvery = 14;

  protected begin() {
    this.nodes = {
      shop: { kind: "server", label: "Shop", x: 0.08, y: 0.22, nx: 0.16, ny: 0.13 },
      pay: { kind: "server", label: "Payments", x: 0.08, y: 0.53, nx: 0.5, ny: 0.13 },
      search: { kind: "server", label: "Search", x: 0.08, y: 0.84, nx: 0.84, ny: 0.13 },
      ai: { kind: "cube", glyph: "atom", tone: "violet", label: "Log analyst", x: 0.27, y: 0.53, nx: 0.5, ny: 0.37 },
      ticket: { kind: "cube", glyph: "box", tone: "amber", label: "Ticket", x: 0.44, y: 0.28, nx: 0.16, ny: 0.37 },
      team: { kind: "cube", glyph: "user", tone: "lime", label: "Team", x: 0.44, y: 0.78, nx: 0.84, ny: 0.37 },
    };
    this.links = [["shop", "ai"], ["pay", "ai"], ["search", "ai"], ["ai", "ticket"], ["ai", "team"]].map(([a, b]) => ({ a, b }));
    this.packets = []; this.night = "pool"; this.stage = -1; this.seen = 0; this.busy = false; this.says = "Choose a night and let the analyst read the logs.";
  }
  choose(night: Night) { if (this.busy) return; this.night = night; this.stage = -1; this.seen = 0; for (const n of Object.values(this.nodes)) n.down = false; this.says = "Ready to read."; this.emit(); }
  private go(stage: number, says: string, tone: "ok" | "bad" | "info" = "info") { this.stage = stage; this.says = says; this.note(says, tone); this.emit(); }
  run() {
    if (this.busy) return;
    this.choose(this.night); this.busy = true; const n = NIGHTS[this.night]; this.go(0, "Collecting the last lines from every service.");
    n.lines.forEach((l, i) => this.after(i * 0.45, () => { const from = l.slice(6, 13).trim(); this.send([from, "ai"], { tone: from === n.bad ? "red" : "cyan", onHop: () => { this.seen++; this.emit(); } }); }));
    this.after(4, () => { if (n.bad) this.nodes[n.bad].down = true; this.go(1, n.group, n.bad ? "bad" : "ok"); });
    this.after(6.2, () => {
      if (!n.bad) { this.busy = false; this.go(1, "All fine. No ticket, and nobody is woken up.", "ok"); return; }
      this.go(2, n.cause);
      this.after(2, () => this.send(["ai", "ticket"], { tone: "amber", onHop: () => this.go(3, `Ticket opened: ${n.ticket}.`) }));
      this.after(4.2, () => this.send(["ai", "team"], { tone: "lime", onHop: () => { this.busy = false; this.go(4, "The team gets a short message. A person checks the cause and decides on the fix.", "ok"); } }));
    });
  }
  override draw(p: Painter) {
    super.draw(p);
    const n = NIGHTS[this.night], lines: BoardLine[] = n.lines.slice(0, this.seen).map((text) => { const hit = this.stage >= 1 && n.bad !== null && /no free|timed out|disk/.test(text); return { text, tone: hit ? "red" : "dim", band: hit ? "red" : undefined }; });
    if (!lines.length) lines.push({ text: "Nothing read yet." });
    if (this.stage >= 1) lines.push({ text: "" }, { text: `How serious: ${n.level}`, tone: n.bad ? "amber" : "lime" });
    if (this.stage >= 2) lines.push({ text: n.cause, tone: "cyan" });
    drawBoard(p, "Service logs", lines);
  }
  demo() { this.choose((["pool", "disk"] as const)[this.shown++ % 2]); this.run(); }
}

export default defineSim(() => new Logs(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        <Choice label="Night" value={sim.night} onChange={(v) => sim.choose(v)} options={(Object.keys(NIGHTS) as Night[]).map((id) => ({ id, text: NIGHTS[id].name }))} />
        <Act main onClick={() => sim.run()} disabled={sim.busy}>Read the logs</Act>
      </Controls>
      <Steps names={STAGES} at={sim.stage} />
      <Says sim={sim} />
      <Two><Code title="Made-up log lines">{NIGHTS[sim.night].lines.slice(0, sim.seen).join("\n") || "Nothing read yet."}</Code><Log sim={sim} title="What the analyst did" /></Two>
    </>
  );
});
