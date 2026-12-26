import { GraphSim } from "./engine/Sim";
import { Act, Controls, Log, Says, useSim } from "./engine/controls";
import type { Painter } from "./engine/painter";
import { defineSim } from "./engine/types";

/* Addresses come from the ranges reserved for documentation, so they belong to nobody. */
const HOME = "203.0.113.24", SERVER = "198.51.100.7", SITE = "example.com";

/** Mixes the message with random bytes. It shows what an observer sees; OpenVPN itself uses TLS and ciphers such as AES-GCM. */
const scramble = (text: string) => {
  const plain = new TextEncoder().encode(text), key = crypto.getRandomValues(new Uint8Array(plain.length));
  return [...plain].map((b, i) => (b ^ key[i]).toString(16).padStart(2, "0")).join("");
};
interface View { route: string; content: string; from: string }

class Vpn extends GraphSim {
  state: "off" | "connecting" | "on" = "off";
  message = "Meet at 6 pm";
  network: View | null = null;
  website: View | null = null;
  private strength = 0;
  override demoEvery = 13;

  protected begin() {
    this.nodes = {
      client: { kind: "screen", label: "Your device", sub: HOME, x: 0.1, y: 0.56, nx: 0.27, ny: 0.13 },
      isp: { kind: "cube", glyph: "wifi", tone: "amber", label: "Local network", sub: "Someone may listen", x: 0.37, y: 0.56, nx: 0.7, ny: 0.34 },
      aws: { kind: "server", tone: "lime", label: "VPN server on AWS", sub: SERVER, x: 0.64, y: 0.28, nx: 0.27, ny: 0.56 },
      web: { kind: "globe", tone: "violet", label: "Internet", sub: SITE, x: 0.9, y: 0.56, nx: 0.6, ny: 0.83 },
    };
    this.packets = []; this.state = "off"; this.message = "Meet at 6 pm"; this.network = this.website = null; this.strength = 0;
    this.says = "The VPN is off. Send a message and see who can read it."; this.wire();
  }
  private wire() {
    const on = this.state === "on"; this.nodes.aws.ghost = this.state === "off";
    this.links = [{ a: "client", b: "isp", tone: on ? "cyan" : "amber" }, { a: "isp", b: "web", tone: "amber", off: on }, { a: "isp", b: "aws", tone: "cyan", off: !on }, { a: "aws", b: "web", tone: "violet", off: !on }];
  }
  toggle() {
    if (this.state === "connecting") return;
    if (this.state === "on") { this.state = "off"; this.note("Tunnel closed"); this.says = "The VPN is off. Traffic goes straight out again."; }
    else {
      this.state = "connecting"; this.note("Client hello, checking the server’s certificate"); this.says = "Connecting: both sides prove who they are and agree on keys.";
      this.send(["client", "isp", "aws", "isp", "client"], { tone: "lime", speed: 2.6, label: "handshake", onHop: (at, p) => {
        if (at === "aws") { this.note("Certificates verified, keys agreed"); this.emit(); }
        if (at === "client" && p.leg === 4) { this.state = "on"; this.note("Tunnel is up", "ok"); this.says = "The tunnel is up. Send the same message again."; this.wire(); this.emit(); }
      } });
    }
    this.wire(); this.emit();
  }
  setMessage(text: string) { this.message = text; this.emit(); }
  transmit() {
    const text = this.message.trim() || "Hello", on = this.state === "on", cipher = scramble(text), short = (s: string) => (s.length > 14 ? `${s.slice(0, 13)}…` : s);
    this.note(on ? `Sent through the tunnel: ${cipher.slice(0, 24)}` : `Sent in the open: ${text}`);
    this.says = "Sending."; this.emit();
    const arrive = () => { this.website = { route: SITE, content: text, from: on ? SERVER : HOME }; this.says = on ? "The network saw only scrambled bytes. The site saw the server’s address." : "The network read the message and where it went. The site saw your address."; this.emit(); };
    if (!on) { this.send(["client", "isp", "web"], { tone: "amber", speed: 0.95, label: short(text), onHop: (at) => { if (at === "isp") { this.network = { route: `${HOME} → ${SITE}`, content: text, from: HOME }; this.emit(); } else arrive(); } }); return; }
    this.send(["client", "isp", "aws"], { tone: "cyan", speed: 0.95, label: short(cipher), onHop: (at) => {
      if (at === "isp") { this.network = { route: `${HOME} → ${SERVER}`, content: cipher, from: HOME }; this.emit(); }
      else this.send(["aws", "web"], { tone: "lime", speed: 1, label: short(text), onHop: arrive });
    } });
  }
  protected override step(dt: number) { super.step(dt); this.strength += ((this.state === "on" ? 1 : 0) - this.strength) * Math.min(1, dt * 4); if (this.strength < 0.01) this.strength = 0; }
  protected override under(p: Painter) {
    const [a, b, c] = ["client", "isp", "aws"].map((id) => this.at(p, id)); p.tunnel(a, b, Math.min(1, this.strength * 2)); p.tunnel(b, c, Math.max(0, this.strength * 2 - 1));
  }
  demo() { this.transmit(); this.after(3.2, () => { if (this.state === "off") this.toggle(); }); this.after(6.8, () => this.transmit()); }
}

export default defineSim(() => new Vpn(), ({ sim }) => {
  useSim(sim);
  const cell = "border-t border-line p-2.5 align-top [overflow-wrap:anywhere]";
  return (
    <>
      <Controls>
        <Act onClick={() => sim.toggle()} aria-pressed={sim.state === "on"} disabled={sim.state === "connecting"}>{sim.state === "on" ? "Turn VPN off" : sim.state === "off" ? "Turn VPN on" : "Connecting"}</Act>
        <label className="flex min-w-0 flex-1 basis-56 items-center gap-2 font-medium">Message <input className="field min-w-0" value={sim.message} maxLength={40} onChange={(e) => sim.setMessage(e.target.value)} /></label>
        <Act main onClick={() => sim.transmit()} disabled={sim.state === "connecting"}>Send</Act>
      </Controls>
      <Says sim={sim} />
      <div className="rounded-lg border border-line bg-bg">
        <table className="w-full table-fixed text-left text-[.92rem]">
          <caption className="sr-only">What each party can see</caption>
          <thead><tr><th scope="col" className="w-1/4 p-2.5 font-semibold text-muted">What they see</th><th scope="col" className="p-2.5 font-semibold">Local network</th><th scope="col" className="p-2.5 font-semibold">Website</th></tr></thead>
          <tbody>
            <tr><th scope="row" className={`${cell} font-medium text-muted`}>Message</th><td className={`${cell} font-mono`}>{sim.network?.content ?? "–"}</td><td className={`${cell} font-mono`}>{sim.website?.content ?? "–"}</td></tr>
            <tr><th scope="row" className={`${cell} font-medium text-muted`}>Addresses</th><td className={`${cell} font-mono`}>{sim.network?.route ?? "–"}</td><td className={`${cell} font-mono`}>{sim.website ? `from ${sim.website.from}` : "–"}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">The message is sent without HTTPS here, to make the difference visible. The scrambling is illustrative.</p>
      <Log sim={sim} title="Connection" />
    </>
  );
});
