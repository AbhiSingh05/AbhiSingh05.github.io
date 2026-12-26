/** Anything with `confirmed: false` is a draft: it shows with a DRAFT tag in development and never reaches production. */
export interface Draftable { confirmed?: boolean }

export interface Link extends Draftable { url: string }
export interface Photo extends Draftable {
  /** Path inside /public, e.g. "images/tedx-1.webp". Leave empty to keep a labelled placeholder in draft mode. */
  src: string;
  alt: string;
  caption?: string;
  /** What belongs here. Shown on the placeholder. */
  wanted?: string;
}
export interface Feature extends Draftable { text: string }

export type SimId = "fullstack" | "cloud" | "vpn" | "pipeline" | "delivery" | "ratelimit" | "indexing" | "auth" | "aisec" | "agents" | "review" | "logs" | "rag" | "scale" | "apisec" | "queue" | "workflow" | "query";
export type ArtId = SimId | "orbit" | "prompt" | "kanban";

export interface ArchNode { id: string; label: string; sub: string; detail: string }
export interface Project {
  id: string;
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  features: Feature[];
  study: { heading: string; text: string; confirmed?: boolean }[];
  architecture?: { nodes: ArchNode[]; note: string };
  art: ArtId;
  sim?: SimId;
  repo?: Link;
  demo?: Link;
  /** A real screenshot replaces the generated illustration. */
  thumbnail?: string;
  confirmed?: boolean;
}
export interface Job extends Draftable {
  id: string;
  role: string;
  org: string;
  programme?: string;
  department?: string;
  location: string;
  /** YYYY-MM */
  start: string;
  end: string;
  endNote?: string;
  duties: ({ title: string; text: string } & Draftable)[];
  tools: string[];
  photos: Photo[];
}
export interface Study { title: string; place: string; board?: string; when: string; location: string; now?: boolean }
export interface Achievement extends Draftable {
  id: string;
  title: string;
  kind: "Event" | "Challenge" | "Certification" | "Volunteering" | "Competition" | "Community";
  text: string;
  date?: string;
  icon: "flag" | "code" | "award" | "mic" | "trophy" | "users";
  images: Photo[];
}
export interface SkillGroup { name: string; skills: string[] }
