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
  {
    id: "agents", title: "AI agents", card: "Three small agents check every change, each for one thing.",
    intro: "Send a change to three agents that work side by side. Slip a problem in, then switch the agents off and send it again. A scripted example, no real model is involved.",
    how: "Each agent has one narrow job, which makes it easier to trust and to test than one agent that does everything. They work at the same time, so three checks take as long as one. What they find goes back to the author, and a person still decides what is merged.",
    load: () => import("../simulations/agents"),
  },
  {
    id: "review", title: "Automated code review", card: "A pull request is read, questioned, fixed and merged.",
    intro: "Choose a made-up pull request and watch an AI reviewer go through it. A scripted example, no real model is involved.",
    how: "Opening a pull request starts the review by itself. The reviewer reads the change, explains what could go wrong and points at the line. After a fix it reads again. It does not merge anything: it saves people the first pass, and a person has the last word.",
    load: () => import("../simulations/review"),
  },
  {
    id: "logs", title: "AI log analyst", card: "Something fails at night. Find out what, and tell the right people.",
    intro: "Logs from three made-up services reach an analyst, which looks for the one problem behind many lines. A scripted example, no real model is involved.",
    how: "Most of the work is sorting. Lines that describe the same problem are put together, then judged by how much harm they do. Only then does the analyst suggest a cause, open one ticket and send one message. On a quiet night it stays silent, because an alarm that always rings is ignored.",
    load: () => import("../simulations/logs"),
  },
  {
    id: "rag", title: "RAG engine", card: "Ask a handbook a question and see where the answer comes from.",
    intro: "Ask about a made-up library in your own words. The search really runs in your browser, over eleven passages. The answer is quoted from the best match.",
    how: "RAG stands for retrieval-augmented generation: look things up first, then answer from what was found. Real engines turn text into lists of numbers, so passages with a similar meaning end up close together, and a language model writes the answer. This small version compares words instead and quotes the passage. Either way, showing the source lets the reader check it.",
    load: () => import("../simulations/rag"),
  },
  {
    id: "scale", title: "System design at scale", card: "Raise the load and add only the part you need next.",
    intro: "Start with one server and one database. Raise the load until something turns red, then choose what to add. The capacities are rounded, made-up numbers.",
    how: "Growth moves the bottleneck. More servers move it to the database, a cache takes away repeated questions, a queue spreads out writes, and read replicas share the reading. Each part also brings cost and new ways to fail, so it is added when it is needed and not before.",
    load: () => import("../simulations/scale"),
  },
  {
    id: "queue", title: "Scaling on demand", card: "Slow work waits in line while more workers join.",
    intro: "The app puts slow jobs in a queue and workers take them one by one. Start a busy hour, then let the number of workers follow the queue.",
    how: "The app only has to write the job down, so it can answer at once. If work arrives faster than it is finished, the queue grows and nothing is lost. Automatic scaling watches the length of the queue, adds workers while it is long and removes them when it is empty.",
    load: () => import("../simulations/queue"),
  },
  {
    id: "workflow", title: "Cloud workflows", card: "One upload, three jobs side by side, and a retry when one fails.",
    intro: "A file goes through a check, three parallel jobs and a final step. Make one of them fail and see what has to be repeated.",
    how: "A workflow service keeps track of which steps are finished. Steps that do not depend on each other run side by side, and the next one waits for all of them. When one fails, only that one is repeated. In a real cloud each step could be a small function that runs only while there is work.",
    load: () => import("../simulations/workflow"),
  },
  {
    id: "apisec", title: "API security", card: "Three questions stand between a request and the data.",
    intro: "Send an honest request, then three dishonest ones. Switch a check off to see what it was for.",
    how: "Each check answers a different question. Login: who is asking? Ownership: may this person see this very record? Input: is this the kind of value we expect? Real code also passes values to the database separately from the query, so text can never turn into a command.",
    load: () => import("../simulations/apisec"),
  },
  {
    id: "query", title: "Query optimisation", card: "Same page, same traffic, 14 rows instead of 40,000.",
    intro: "A page asks the database four times, and each time it reads the whole table. Send traffic, then turn on the two fixes. The timings are made up.",
    how: "Slow queries hurt everyone, not only the person who asked: they hold a connection while others wait. An index finds a row in a few steps, and one combined query replaces four separate trips. Together they free the connections so quickly that the same database can serve far more people.",
    load: () => import("../simulations/query"),
  },
];
export const simById = (id: SimId) => simulations.find((s) => s.id === id)!;

/** The cards of the playground. The AI security demo has a section of its own. */
export const playground: { title: string; note: string; ids: SimId[] }[] = [
  { title: "AI at work", note: "What small, supervised AI helpers can take over.", ids: ["agents", "review", "logs", "rag"] },
  { title: "Architecture and cloud", note: "How systems grow, share work and survive failures.", ids: ["fullstack", "scale", "queue", "workflow", "cloud", "pipeline", "delivery", "ratelimit"] },
  { title: "Security and data", note: "Who gets in, and how quickly data is found.", ids: ["apisec", "auth", "vpn", "indexing", "query"] },
];
