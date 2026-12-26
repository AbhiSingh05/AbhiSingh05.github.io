import type { SimModule } from "../simulations/engine/types";
import type { SimId } from "./types";

export interface SimInfo {
  id: SimId;
  title: string;
  card: string;
  intro: string;
  how: string;
  load: () => Promise<{ default: SimModule }>;
}

/** Each simulation is its own chunk and is fetched only when its card comes near the screen. */
export const simulations: SimInfo[] = [
  {
    id: "fullstack", title: "Full stack architecture", card: "Send GET, POST, PUT and DELETE requests through every layer of an app.",
    intro: "Pick a method and follow the request from the browser to the database and back. The records below change as you go.",
    how: "The interface never touches the database. It asks the REST API, the server checks the request and applies the rules, and only then is data read or written. The status code tells the client what happened: 200 for success, 201 for created, 404 when there is nothing to change, 503 when a part behind the API is down.",
    load: () => import("../simulations/fullstack"),
  },
  {
    id: "cloud", title: "Cloud infrastructure", card: "Balance traffic over three servers, then switch one off.",
    intro: "The load balancer shares requests between healthy servers. Raise the traffic or fail a server and watch the others take over.",
    how: "Requests go to healthy servers in turn. When a server fails, a few requests are lost until the next health check notices; after that the rest carry its share. If the remaining servers run out of free slots, new requests are turned away, which is why real systems keep spare capacity.",
    load: () => import("../simulations/cloud"),
  },
  {
    id: "vpn", title: "VPN and network security", card: "Turn a tunnel on and compare what each party can read.",
    intro: "Send a message with the VPN off, then on. The table shows what the local network and the website can each see.",
    how: "Without a VPN, the local network sees where your traffic goes, and can read it if the site does not use HTTPS. With one, it sees only encrypted packets going to the VPN server, and the website sees the server’s address instead of yours. The VPN server itself still sees the traffic leave, which is one reason to run your own.",
    load: () => import("../simulations/vpn"),
  },
  {
    id: "pipeline", title: "DevOps CI/CD pipeline", card: "Push a commit, break a stage, see what reaches production.",
    intro: "Push a commit and follow it through the pipeline. Choose a stage to break first and see how far the change gets.",
    how: "Every change passes the same automatic steps. A failed stage stops the release, so production keeps running the last good version. If the deployment itself fails its health check, the pipeline rolls back.",
    load: () => import("../simulations/pipeline"),
  },
  {
    id: "delivery", title: "Real-time delivery tracking", card: "Follow a rider live, then cut the connection.",
    intro: "Place an order and follow the rider. Location updates arrive over a simulated WebSocket. Drop the connection to see what the customer sees.",
    how: "A WebSocket stays open, so the server can push each new position instead of the app asking again and again. When the connection drops, the rider keeps moving but the customer’s map is stuck at the last known point. On reconnecting, the app takes the latest state and catches up.",
    load: () => import("../simulations/delivery"),
  },
  {
    id: "ratelimit", title: "API rate limiting", card: "Flood an API and watch the gate answer 429.",
    intro: "Each request takes a token from the bucket. When the bucket is empty, the gate answers 429 Too Many Requests.",
    how: "This is a token bucket. Tokens refill at a steady rate up to a limit, so short bursts pass but a flood does not. Rejected clients get a quick, cheap answer and can try again later, and the service behind the gate stays healthy for everyone.",
    load: () => import("../simulations/ratelimit"),
  },
  {
    id: "indexing", title: "Database indexing", card: "Race a full scan against an index on up to a million rows.",
    intro: "Both searches really run in your browser, on the same generated rows. The counters are the comparisons each one made.",
    how: "Without an index, the database reads rows until it finds the right one. An index keeps the keys in order, so every comparison rules out a large part of what is left. This demo uses binary search; real databases use B-trees, which work on the same idea with fewer, wider steps. The price is extra storage and a little more work on every write.",
    load: () => import("../simulations/indexing"),
  },
  {
    id: "auth", title: "Authentication and authorisation", card: "Log in, get a token, and try doors you may not open.",
    intro: "Log in with the right or wrong password, then use the token. Expire it or tamper with it and see which check refuses you.",
    how: "Authentication asks who you are, authorisation asks what you may do. After a correct login the server signs a token holding your role and an expiry time. Every later request is checked: a changed or expired token gets 401, a valid token without the right role gets 403.",
    load: () => import("../simulations/auth"),
  },
  {
    id: "aisec", title: "AI security", card: "Attack an AI system, then switch its defences off.",
    intro: "One AI system with a check at every step. Pick an attack, then switch the defences off: the same attack runs again. A scripted example, no real model is involved.",
    how: "No single check catches everything, so each step has its own. Text from outside is treated as content, packages must match a known checksum, tools open only what the task needs, and replies are read before they leave. The monitor is there for whatever slips past: it limits the damage, brings back the last good version and suggests a new rule for a person to review.",
    load: () => import("../simulations/aisec"),
  },
];
/** The AI security demo has a section of its own. */
export const playground = simulations.filter((s) => s.id !== "aisec");
export const simById = (id: SimId) => simulations.find((s) => s.id === id)!;
