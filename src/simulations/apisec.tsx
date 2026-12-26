import { GraphSim } from "./engine/Sim";
import { Act, Controls, Log, Says, Stat, Toggle, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

const REQUESTS = {
  good: { name: "Honest request", call: "GET /orders/12", stop: null, held: "", harm: "" },
  anon: { name: "No login", call: "GET /orders/12, no token", stop: "login", held: "401: the request does not say who is asking.", harm: "A stranger reads an order without logging in." },
  other: { name: "Someone else’s order", call: "GET /orders/99", stop: "owner", held: "403: we know who you are, but order 99 is not yours.", harm: "One customer reads the address of another." },
  sql: { name: "SQL injection", call: "GET /orders?id=1 OR 1=1", stop: "input", held: "400: an order number is a number. This is not.", harm: "The text became part of the query, and every order came back." },
} as const;
type Kind = keyof typeof REQUESTS;
const CHECKS = ["login", "owner", "input"] as const;

class ApiSecurity extends GraphSim {
  checks: Record<(typeof CHECKS)[number], boolean> = { login: true, owner: true, input: true };
  busy = false;
  stopped = 0;
  leaked = 0;
  private shown = 0;
  override demoEvery = 9;

  protected begin() {
    this.nodes = {
      client: { kind: "screen", label: "Client", x: 0.09, y: 0.53, nx: 0.27, ny: 0.13 },
      login: { kind: "cube", glyph: "user", label: "Who are you?", x: 0.295, y: 0.53, nx: 0.73, ny: 0.25 },
      owner: { kind: "cube", glyph: "key", label: "Is it yours?", x: 0.5, y: 0.53, nx: 0.27, ny: 0.45 },
      input: { kind: "cube", glyph: "braces", label: "Does it make sense?", x: 0.705, y: 0.53, nx: 0.68, ny: 0.63 },
      data: { kind: "db", label: "Orders", x: 0.91, y: 0.53, nx: 0.27, ny: 0.84 },
    };
    this.links = [["client", "login"], ["login", "owner"], ["owner", "input"], ["input", "data"]].map(([a, b]) => ({ a, b }));
    this.packets = []; this.checks = { login: true, owner: true, input: true }; this.busy = false; this.stopped = this.leaked = 0; this.says = "Send an honest request, then try to sneak something past.";
  }
  toggle(id: (typeof CHECKS)[number], on: boolean) { this.checks[id] = on; this.nodes[id].ghost = !on; this.emit(); }
  request(kind: Kind) {
    if (this.busy) return;
    const r = REQUESTS[kind], bad = r.stop !== null; this.busy = true; this.nodes.data.down = false; this.note(`→ ${r.call}`); this.says = `${r.name}: ${r.call}`; this.emit();
    const finish = (says: string, ok: boolean) => { this.busy = false; this.says = says; this.note(`← ${says}`, ok ? "ok" : "bad"); this.emit(); };
    this.send(["client", "login", "owner", "input", "data"], { tone: bad ? "red" : "cyan", speed: 1.5, onHop: (at) => {
      if (at === r.stop && this.checks[r.stop]) {
        this.stopped++; const back = ["client", ...CHECKS].slice(0, CHECKS.indexOf(r.stop) + 2).reverse(); this.nodes[at].down = true;
        this.send(back, { tone: "amber", speed: 2.4, label: r.held.slice(0, 3), onHop: (to) => { if (to === "client") { this.nodes[r.stop].down = false; finish(r.held, true); } } }); return false;
      }
      if (at === "data") { if (bad) { this.nodes.data.down = true; this.leaked++; finish(r.harm, false); } else this.send(["data", "input", "owner", "login", "client"], { tone: "lime", speed: 2.6, label: "200", onHop: (to) => { if (to === "client") finish("200: here is your order.", true); } }); }
    } });
  }
  demo() { this.request((["other", "sql", "anon"] as const)[this.shown++ % 3]); this.after(5, () => this.request("good")); }
}

export default defineSim(() => new ApiSecurity(), ({ sim }) => {
  useSim(sim);
  const names = { login: "Check login", owner: "Check ownership", input: "Check input" };
  return (
    <>
      <Controls>{(Object.keys(REQUESTS) as Kind[]).map((k) => <Act key={k} main={k === "good"} disabled={sim.busy} onClick={() => sim.request(k)}>{REQUESTS[k].name}</Act>)}</Controls>
      <Controls>{CHECKS.map((c) => <Toggle key={c} label={names[c]} on={sim.checks[c]} onChange={(on) => sim.toggle(c, on)} />)}<Stat value={sim.stopped} label="stopped" /><Stat value={sim.leaked} label="leaked" tone="text-warn" /></Controls>
      <Says sim={sim} />
      <Log sim={sim} title="Requests" />
    </>
  );
});
