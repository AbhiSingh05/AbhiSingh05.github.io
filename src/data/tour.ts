import type { SimId } from "./types";

export interface TourStop {
  /** CSS selector of what to highlight. Stops whose target is missing are skipped. */
  target: string;
  title: string;
  text: string;
  /** Seconds before moving on by itself. */
  takes: number;
  /** Opens this simulation and plays it. */
  sim?: SimId;
}

export const tourStops: TourStop[] = [
  { target: "[data-tour=intro]", title: "Meet Abhishek", text: "Full stack developer and cloud & DevOps enthusiast, currently an IT Intern at NTPC Dadri.", takes: 7 },
  { target: "[data-sim-dialog]", sim: "aisec", title: "Can you trick an AI?", text: "A hidden line in a document tries to take over. The checks stop it. Then I switch them off.", takes: 13 },
  { target: "[data-tour=about]", title: "Build, run, learn", text: "Web applications, a self-hosted cloud server, and enterprise software from the inside.", takes: 7 },
  { target: "[data-tour=ntpc]", title: "IT Intern, NTPC Dadri", text: "Gate pass and asset systems, software testing and SAP, under the Prime Minister Internship Scheme.", takes: 8 },
  { target: "[data-tour=playground]", title: "The technical playground", text: "All of these run in your browser. Let me open a few.", takes: 7 },
  { target: "[data-sim-dialog]", sim: "agents", title: "Three agents, one change", text: "Each agent looks for one kind of problem. One of them is about to find something.", takes: 12 },
  { target: "[data-sim-dialog]", sim: "review", title: "A review nobody asked for", text: "The reviewer starts by itself, points at the line, and reads again after the fix.", takes: 14 },
  { target: "[data-sim-dialog]", sim: "logs", title: "The night shift", text: "Many log lines, one real problem. The analyst finds it and tells the team.", takes: 13 },
  { target: "[data-sim-dialog]", sim: "rag", title: "Answers with a source", text: "The question finds the closest passages, and the answer says where it came from.", takes: 9 },
  { target: "[data-sim-dialog]", sim: "scale", title: "Growing pains", text: "The load rises until something turns red. Then I add only the part that is missing.", takes: 14 },
  { target: "[data-sim-dialog]", sim: "fullstack", title: "A request, end to end", text: "A POST travels through the API to the database, and the new record comes back.", takes: 14 },
  { target: "[data-sim-dialog]", sim: "cloud", title: "Losing a server", text: "One server fails. The health check notices, and the other two take over.", takes: 14 },
  { target: "[data-tour=skills]", title: "Skills, wired to work", text: "Pick a project to see what went into it, or a skill to see where it was used.", takes: 8 },
  { target: "[data-tour=projects]", title: "Projects", text: "Each one opens into a short case study. Some have a simulation to play with.", takes: 8 },
  { target: "[data-tour=education]", title: "Education", text: "A diploma in computer engineering, then a B.Tech in computer science.", takes: 6 },
  { target: "[data-tour=achievements]", title: "Beyond the code", text: "Rank 4 in a state cyber security championship, certifications, and time given to events and communities.", takes: 7 },
  { target: "[data-tour=contact]", title: "That’s the tour", text: "Like what you saw? This is the place to get in touch.", takes: 9 },
];
/** For example "about 2 minutes". */
export const tourLength = `about ${Math.round(tourStops.reduce((sum, s) => sum + s.takes, 0) / 60)} minutes`;
