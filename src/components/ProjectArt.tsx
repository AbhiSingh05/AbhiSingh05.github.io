import { asset } from "../data/drafts";
import type { ArtId, Project, SimId } from "../data/types";
import { SimPreview } from "./SimPreview";

const DRAWN: Partial<Record<ArtId, () => React.ReactNode>> = {
  orbit: () => (
    <g fill="none" strokeWidth="1.5">
      {[0, 60, 120].map((a, i) => <g key={a} transform={`rotate(${a} 160 100)`}><ellipse cx="160" cy="100" rx="120" ry="34" stroke={["#3fe9ff", "#a08eff", "#c6ff4a"][i]} opacity=".75" /><ellipse className="spark" pathLength="1" cx="160" cy="100" rx="120" ry="34" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>)}
      <path d="M160 66l30 17v34l-30 17l-30-17V83z" fill="#1a2158" stroke="#aab4ff" /><path d="M130 83l30 17l30-17M160 100v34" stroke="#aab4ff" />
    </g>
  ),
  prompt: () => (
    <g>
      <rect x="34" y="28" width="252" height="34" rx="8" fill="#0b1036" stroke="#5b67be" /><path d="M48 45h118" stroke="#eef0ff" strokeWidth="3" strokeLinecap="round" opacity=".85" /><path className="cursor" d="M174 38v14" stroke="#c6ff4a" strokeWidth="3" /><rect x="246" y="34" width="32" height="22" rx="5" fill="#c6ff4a" /><path d="M256 45h11m-4-4l4 4l-4 4" stroke="#101a00" strokeWidth="2" fill="none" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${34 + i * 87} 78)`}><rect width="78" height="92" rx="8" fill={["#1f2a78", "#3a2373", "#0d4a63"][i]} /><circle cx={24 + i * 14} cy="26" r="10" fill={["#ffc24a", "#ff7ac6", "#c6ff4a"][i]} /><path d={["M0 72l22-26l18 20l14-12l24 26v4q0 8-8 8H8q-8 0-8-8z", "M0 60q20-24 39 0t39 0v24q0 8-8 8H8q-8 0-8-8z", "M0 78l26-40l20 30l12-16l20 28v4q0 8-8 8H8q-8 0-8-8z"][i]} fill={["#3fe9ff", "#a08eff", "#3fe9ff"][i]} opacity=".75" /></g>)}
    </g>
  ),
  kanban: () => (
    <g>{[0, 1, 2].map((c) => <g key={c} transform={`translate(${30 + c * 90} 24)`}><rect width="80" height="152" rx="8" fill="#0b1036" stroke="#39438f" /><path d="M10 15h34" stroke={["#a08eff", "#3fe9ff", "#c6ff4a"][c]} strokeWidth="4" strokeLinecap="round" />{Array.from({ length: [3, 2, 1][c] }, (_, i) => <g key={i} transform={`translate(8 ${28 + i * 39})`}><rect width="64" height="32" rx="5" fill="#222b6b" /><path d="M8 11h38M8 21h22" stroke="#aeb6dc" strokeWidth="3" strokeLinecap="round" /></g>)}</g>)}</g>
  ),
};

export function ProjectArt({ project, className = "" }: { project: Project; className?: string }) {
  if (project.thumbnail) return <img src={asset(project.thumbnail)} alt={`Screenshot of ${project.name}`} loading="lazy" decoding="async" className={`object-cover ${className}`} />;
  const draw = DRAWN[project.art];
  if (!draw) return <SimPreview id={project.art as SimId} className={className} />;
  return <div className={`bg-[radial-gradient(circle_at_70%_20%,#2b2478,#0a0f33_65%)] ${className}`}><svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label={`Illustration for ${project.name}`}>{draw()}</svg></div>;
}
