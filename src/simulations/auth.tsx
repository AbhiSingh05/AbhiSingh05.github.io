import { GraphSim } from "./engine/Sim";
import { Act, Choice, Code, Controls, Log, Says, Toggle, Two, useSim } from "./engine/controls";
import { defineSim } from "./engine/types";

type Role = "customer" | "admin";
interface Token { sub: string; role: Role; exp: "valid" | "expired"; tampered: boolean }

class Auth extends GraphSim {
  role: Role = "customer";
  goodPassword = true;
  token: Token | null = null;
  busy = false;
  override demoEvery = 13;

  protected begin() {
    this.nodes = {
      client: { kind: "screen", label: "Login form", x: 0.1, y: 0.52, nx: 0.27, ny: 0.13 },
      check: { kind: "cube", glyph: "user", tone: "violet", label: "Credential check", x: 0.36, y: 0.27, nx: 0.73, ny: 0.3 },
      token: { kind: "cube", glyph: "key", tone: "lime", label: "Token service", x: 0.62, y: 0.27, nx: 0.73, ny: 0.55 },
      guard: { kind: "cube", glyph: "shield", label: "Token check", x: 0.42, y: 0.77, nx: 0.27, ny: 0.55 },
      data: { kind: "db", label: "Protected resource", x: 0.88, y: 0.6, nx: 0.5, ny: 0.83 },
    };
    this.links = [{ a: "client", b: "check" }, { a: "check", b: "token" }, { a: "client", b: "guard" }, { a: "guard", b: "data" }];
    this.packets = []; this.role = "customer"; this.goodPassword = true; this.token = null; this.busy = false; this.says = "Log in to get a token, or try a page without one.";
  }
  set(change: Partial<Pick<Auth, "role" | "goodPassword">>) { Object.assign(this, change); this.emit(); }
  private back(path: string[], status: string, says: string, good: boolean, then?: () => void) {
    this.send(path, { tone: good ? "lime" : "red", label: status, speed: 1.9, onHop: (at) => { if (at !== "client") return; this.busy = false; then?.(); this.note(`← ${status}`, good ? "ok" : "bad"); this.says = says; this.emit(); } });
  }
  login() {
    if (this.busy) return;
    this.busy = true; const good = this.goodPassword, role = this.role; this.note(`→ POST /login as ${role}`); this.says = "Checking the password against its stored hash."; this.emit();
    this.send(["client", "check"], { label: "login", onHop: () => this.after(0.6, () => {
      if (!good) { this.token = null; this.back(["check", "client"], "401", "401 Unauthorized: wrong password, so no token was made.", false); return; }
      this.says = "The password matches. A token is being signed."; this.emit();
      this.send(["check", "token"], { tone: "violet", onHop: () => this.after(0.5, () => this.back(["token", "check", "client"], "200 token", "Logged in. The token travels with every request from now on.", true, () => { this.token = { sub: "demo-user", role, exp: "valid", tampered: false }; })) });
    }) });
  }
  visit(page: "/orders" | "/admin") {
    if (this.busy) return;
    this.busy = true; const t = this.token; this.note(`→ GET ${page}${t ? " with a token" : ""}`); this.says = "The guard checks signature, expiry and role."; this.emit();
    this.send(["client", "guard"], { label: page, onHop: () => this.after(0.6, () => {
      const refuse = (status: string, says: string) => this.back(["guard", "client"], status, says, false);
      if (!t) refuse("401", "401 Unauthorized: there is no token.");
      else if (t.tampered) refuse("401", "401 Unauthorized: the signature no longer matches the contents.");
      else if (t.exp === "expired") refuse("401", "401 Unauthorized: the token has expired. Log in again.");
      else if (page === "/admin" && t.role !== "admin") refuse("403", "403 Forbidden: we know who you are, but this page is for admins.");
      else this.send(["guard", "data"], { onHop: () => this.after(0.3, () => this.back(["data", "guard", "client"], "200", `200 OK: ${page} opened.`, true)) });
    }) });
  }
  expire() { if (!this.token) return; this.token = { ...this.token, exp: "expired" }; this.note("Time passes, the token expires"); this.says = "The token has expired. Try a page."; this.emit(); }
  tamper() { if (!this.token) return; this.token = { ...this.token, role: "admin", tampered: true }; this.note("Role in the token changed to admin by hand"); this.says = "The token now claims the admin role, but it was not signed again. Try /admin."; this.emit(); }
  demo() { this.login(); this.after(5, () => this.visit("/orders")); this.after(9, () => this.visit("/admin")); }
}

export default defineSim(() => new Auth(), ({ sim }) => {
  useSim(sim);
  const t = sim.token;
  return (
    <>
      <Controls>
        <Choice label="Log in as" value={sim.role} onChange={(role) => sim.set({ role })} options={[{ id: "customer", text: "Customer" }, { id: "admin", text: "Admin" }]} />
        <Toggle label="Correct password" on={sim.goodPassword} onChange={(goodPassword) => sim.set({ goodPassword })} />
        <Act main onClick={() => sim.login()} disabled={sim.busy}>Log in</Act>
      </Controls>
      <Controls>
        <Act onClick={() => sim.visit("/orders")} disabled={sim.busy}>Open /orders</Act><Act onClick={() => sim.visit("/admin")} disabled={sim.busy}>Open /admin</Act>
        <Act onClick={() => sim.expire()} disabled={!t || sim.busy}>Expire token</Act><Act onClick={() => sim.tamper()} disabled={!t || sim.busy}>Tamper with token</Act>
      </Controls>
      <Says sim={sim} />
      <Two>
        <Code title="Token held by the client (simulated)">{t ? `${JSON.stringify({ sub: t.sub, role: t.role, exp: t.exp }, null, 1)}\nsignature: ${t.tampered ? "does not match" : "valid"}` : "No token"}</Code>
        <Log sim={sim} title="Requests" />
      </Two>
    </>
  );
});
