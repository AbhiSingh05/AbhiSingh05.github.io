import { GraphSim } from "./engine/Sim";
import { Act, Code, Controls, Log, Says, Toggle, Two, useSim } from "./engine/controls";
import type { Tone } from "./engine/painter";
import { defineSim } from "./engine/types";

type Method = "GET" | "POST" | "PUT" | "DELETE";
const TONES: Record<Method, Tone> = { GET: "cyan", POST: "lime", PUT: "amber", DELETE: "violet" };
const GOODS = ["Mangoes", "Rice", "Paneer", "Tea", "Spinach", "Curd", "Lentils"];
const REASON: Record<number, string> = { 200: "OK", 201: "Created", 404: "Not Found", 503: "Service Unavailable" };

class FullStack extends GraphSim {
  rows: { id: number; name: string; qty: number }[] = [];
  dbDown = false;
  response = "";
  private nextId = 1;
  override demoEvery = 9;

  protected begin() {
    this.nodes = {
      client: { kind: "screen", label: "Client", x: 0.1, y: 0.48, nx: 0.27, ny: 0.13 },
      react: { kind: "cube", glyph: "atom", tone: "violet", label: "React frontend", x: 0.3, y: 0.48, nx: 0.73, ny: 0.27 },
      api: { kind: "cube", glyph: "braces", label: "REST API", x: 0.5, y: 0.48, nx: 0.27, ny: 0.46 },
      node: { kind: "server", tone: "lime", label: "Node.js backend", x: 0.7, y: 0.48, nx: 0.73, ny: 0.63 },
      db: { kind: "db", label: "MongoDB", x: 0.9, y: 0.48, nx: 0.27, ny: 0.82 },
    };
    this.links = [["client", "react"], ["react", "api"], ["api", "node"], ["node", "db"]].map(([a, b]) => ({ a, b }));
    this.packets = []; this.dbDown = false; this.response = "Send a request to see the response.";
    this.rows = [{ id: 1, name: "Apples", qty: 4 }, { id: 2, name: "Milk", qty: 2 }]; this.nextId = 3;
    this.says = "Pick a method to send a request.";
  }
  setDown(down: boolean) {
    this.dbDown = down; this.nodes.db.down = down;
    this.says = down ? "The database is off. Requests will still reach the server." : "The database is back."; this.emit();
  }
  request(method: Method) {
    const last = this.rows.at(-1), url = method === "GET" || method === "POST" ? "/api/items" : `/api/items/${last?.id ?? 1}`;
    this.note(`→ ${method} ${url}`); this.says = `${method} ${url} is on its way.`; this.emit();
    this.send(["client", "react", "api", "node", "db"], {
      tone: TONES[method], label: method,
      onHop: (at) => {
        if (at === "node" && this.dbDown) { this.after(0.5, () => this.reply(["node", "api", "react", "client"], method, url, 503, { error: "Database unavailable" })); return false; }
        if (at !== "db") return;
        this.after(0.35, () => { const [status, body] = this.apply(method, url); this.reply(["db", "node", "api", "react", "client"], method, url, status, body); });
      },
    });
  }
  /** What the backend does with the collection. */
  private apply(method: Method, url: string): [number, unknown] {
    if (method === "GET") return [200, this.rows];
    if (method === "POST") { const id = this.nextId++, row = { id, name: GOODS[id % GOODS.length], qty: 1 }; this.rows = [...this.rows, row]; return [201, row]; }
    const id = Number(url.split("/").pop()), row = this.rows.find((r) => r.id === id);
    if (!row) return [404, { error: `No item with id ${id}` }];
    if (method === "PUT") { const next = { ...row, qty: row.qty + 1 }; this.rows = this.rows.map((r) => (r.id === id ? next : r)); return [200, next]; }
    this.rows = this.rows.filter((r) => r.id !== id); return [200, { deleted: id }];
  }
  private reply(path: string[], method: Method, url: string, status: number, body: unknown) {
    const good = status < 400;
    this.send(path, {
      tone: good ? "lime" : "red", label: String(status), speed: 2.2,
      onHop: (at) => {
        if (at !== "client") return;
        this.response = `HTTP ${status} ${REASON[status]}\n${JSON.stringify(body, null, 1)}`;
        this.note(`← ${status} ${REASON[status]}  ${method} ${url}`, good ? "ok" : "bad");
        this.says = good ? `${status} ${REASON[status]}: the interface can update.` : `${status} ${REASON[status]}: the interface has to explain this to the user.`; this.emit();
      },
    });
    this.emit();
  }
  demo() { this.request("POST"); this.after(5, () => this.request("GET")); }
}

export default defineSim(() => new FullStack(), ({ sim }) => {
  useSim(sim);
  return (
    <>
      <Controls>
        {(["GET", "POST", "PUT", "DELETE"] as const).map((m) => <Act key={m} main={m === "GET"} onClick={() => sim.request(m)}>{m}</Act>)}
        <Toggle label="Database down" on={sim.dbDown} onChange={(v) => sim.setDown(v)} />
      </Controls>
      <Says sim={sim} />
      <Two><Code title="Response">{sim.response}</Code><Code title={`Collection: ${sim.rows.length} items`}>{sim.rows.map((r) => JSON.stringify(r)).join("\n") || "(empty)"}</Code></Two>
      <Log sim={sim} title="Requests" />
    </>
  );
});
