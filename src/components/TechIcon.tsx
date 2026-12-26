import type { IconType } from "react-icons";
import { FaAws, FaJava } from "react-icons/fa6";
import { SiC, SiCss, SiDotnet, SiExpress, SiFlask, SiGit, SiGithub, SiGreensock, SiHtml5, SiHuggingface, SiJavascript, SiLinux, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs, SiNvidia, SiOpenvpn, SiPython, SiReact, SiSap, SiLeaflet, SiSocketdotio, SiStripe, SiTailwindcss, SiThreedotjs, SiTypescript } from "react-icons/si";
import { DiMsqlServer } from "react-icons/di";
import { Braces } from "lucide-react";

const ICONS: Record<string, IconType> = {
  HTML5: SiHtml5, CSS3: SiCss, JavaScript: SiJavascript, "React.js": SiReact, "Next.js": SiNextdotjs, "Tailwind CSS": SiTailwindcss, "Three.js": SiThreedotjs, "Node.js": SiNodedotjs, "Express.js": SiExpress,
  MongoDB: SiMongodb, MySQL: SiMysql, AWS: FaAws, Linux: SiLinux, Git: SiGit, GitHub: SiGithub, OpenVPN: SiOpenvpn, Python: SiPython, C: SiC, Java: FaJava, GSAP: SiGreensock, SAP: SiSap, "Socket.io": SiSocketdotio, Flask: SiFlask, Stripe: SiStripe, Leaflet: SiLeaflet, TypeScript: SiTypescript, "ASP.NET Core": SiDotnet, "NVIDIA NIM": SiNvidia, "Hugging Face API": SiHuggingface, "SQL Server": DiMsqlServer,
};
export function TechIcon({ name }: { name: string }) {
  if (name === "REST APIs") return <Braces size={17} aria-hidden="true" />;
  const Icon = ICONS[name]; return Icon ? <Icon size={17} aria-hidden="true" className="shrink-0" /> : null;
}
