import { useEffect, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, Line, LineBasicMaterial, NormalBlending, PerspectiveCamera, Points, PointsMaterial, Scene, Vector3, WebGLRenderer } from "three";
import { usePreferences } from "../context/Preferences";
import { useShowcase } from "../context/Showcase";

const place = (lat: number, lon: number, r = 1) => {
  const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180;
  return new Vector3(Math.cos(a) * Math.cos(b) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(b) * r);
};
const HOME: [number, number] = [28.67, 77.45];
const CITIES: [number, number][] = [[51.5, 0], [40.7, -74], [1.3, 103.8], [-33.9, 151.2], [37.4, -122], [-23.5, -46.6], [35.7, 139.7], [50.1, 8.7], [19.1, 72.9]];

/** A turning globe of points with light travelling out from Ghaziabad. Drag to spin it. */
export default function HeroGlobe() {
  const host = useRef<HTMLDivElement>(null);
  const { theme, still: calm } = usePreferences(), covered = useShowcase().sim !== null, still = calm || covered;

  useEffect(() => {
    const el = host.current!, light = theme === "light";
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); } catch { return; } // no WebGL: the rings around the portrait are enough
    renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab"; el.append(renderer.domElement);
    const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.1, 20), globe = new Group(); camera.position.z = 4.75; scene.add(globe); globe.rotation.set(0.42, 3.4, 0);
    const trash: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => { trash.push(x); return x; };

    const dot = document.createElement("canvas"); dot.width = dot.height = 32; const g = dot.getContext("2d")!; g.fillStyle = "#fff"; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill();
    const map = keep(new CanvasTexture(dot)), blending = light ? NormalBlending : AdditiveBlending;
    const cloud = (points: Vector3[], colors: Color[], size: number, opacity: number) => {
      const geo = keep(new BufferGeometry()).setFromPoints(points); geo.setAttribute("color", new BufferAttribute(new Float32Array(colors.flatMap((c) => c.toArray())), 3));
      const made = new Points(geo, keep(new PointsMaterial({ size, map, vertexColors: true, transparent: true, opacity, depthWrite: false, blending }))); globe.add(made); return made;
    };
    const COUNT = 1500, golden = Math.PI * (3 - Math.sqrt(5)), cyan = new Color(light ? "#0a7ea4" : "#3fe9ff"), violet = new Color(light ? "#5a41d6" : "#a08eff"), lime = new Color(light ? "#4b7a00" : "#c6ff4a");
    const shell = Array.from({ length: COUNT }, (_, i) => { const y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), a = golden * i; return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
    cloud(shell, shell.map((p) => cyan.clone().lerp(violet, (1 - p.y) / 2)), 0.036, light ? 0.85 : 0.95);
    const from = place(...HOME), arcs = CITIES.map((c) => {
      const to = place(...c), lift = 1 + from.distanceTo(to) * 0.1, pts = Array.from({ length: 41 }, (_, i) => from.clone().lerp(to, i / 40).normalize().multiplyScalar(1 + Math.sin((i / 40) * Math.PI) * (lift - 1)));
      const arc = new Line(keep(new BufferGeometry().setFromPoints(pts)), keep(new LineBasicMaterial({ color: lime, transparent: true, opacity: light ? 0.55 : 0.4, blending, depthWrite: false }))); globe.add(arc); return pts;
    });
    cloud([from, ...CITIES.map((c) => place(...c))], [lime, ...CITIES.map(() => lime)], 0.055, 1);
    const pulses = cloud(arcs.map((a) => a[0].clone()), arcs.map(() => (light ? new Color("#12173a") : new Color("#ffffff"))), 0.05, 1), spots = pulses.geometry.getAttribute("position") as BufferAttribute;

    let frame = 0, last = 0, clock = 0, spin = 0, lean = 0.42, seen = false, held: { x: number; y: number; at: number } | null = null;
    const paint = () => { arcs.forEach((a, i) => { const p = a[Math.floor(((clock * (0.16 + (i % 3) * 0.04) + i * 0.31) % 1) * 40)]; spots.setXYZ(i, p.x, p.y, p.z); }); spots.needsUpdate = true; renderer.render(scene, camera); };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; clock += dt; // a frame can carry a time from just before `last`
      if (!held) { globe.rotation.y += ((still ? 0 : 0.14) + spin) * dt; spin *= Math.exp(-dt * 1.7); } globe.rotation.x += (lean - globe.rotation.x) * Math.min(1, dt * 3); paint();
    };
    const update = () => { cancelAnimationFrame(frame); if (seen && !document.hidden && !still) { last = performance.now(); frame = requestAnimationFrame(loop); } else if (seen) paint(); };
    const size = new ResizeObserver(() => { const w = el.clientWidth; if (!w) return; renderer.setSize(w, el.clientHeight, false); camera.aspect = w / el.clientHeight; camera.updateProjectionMatrix(); paint(); });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; update(); }); size.observe(el); view.observe(el);
    const canvas = renderer.domElement;
    const down = (e: PointerEvent) => { held = { x: e.clientX, y: e.clientY, at: performance.now() }; canvas.setPointerCapture(e.pointerId); };
    const drag = (e: PointerEvent) => { if (!held) return; const by = (e.clientX - held.x) / (el.clientWidth * 0.36), now = performance.now(); globe.rotation.y += by; spin = Math.max(-5, Math.min(5, by / Math.max(0.008, (now - held.at) / 1000))); held = { x: e.clientX, y: e.clientY, at: now }; if (still) { spin = 0; paint(); } };
    const up = () => { held = null; };
    const hover = (e: PointerEvent) => { if (e.pointerType === "mouse") lean = 0.42 + (e.clientY / innerHeight - 0.5) * 0.35; };
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", drag); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); addEventListener("pointermove", hover, { passive: true }); document.addEventListener("visibilitychange", update);
    return () => { cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); removeEventListener("pointermove", hover); document.removeEventListener("visibilitychange", update); trash.forEach((t) => t.dispose()); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); };
  }, [theme, still]);

  return <div ref={host} className="absolute inset-0" aria-hidden="true" />;
}
