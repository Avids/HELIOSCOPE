import { useEffect, useRef } from "react";
import { PLANETS, SUN, type BodyData } from "../data/planets";

interface Props {
  selectedId: string | null;
  playing: boolean;
  speed: number; // simulated days per real second
  onSelect: (id: string | null) => void;
  onFrame: (simDays: number) => void;
}

interface Star {
  x: number;
  y: number;
  layer: number;
  r: number;
  baseA: number;
  phase: number;
  speed: number;
  hue: string;
}

interface Shooter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const WORLD_R = 300;
const TAU = Math.PI * 2;

export default function OrbitCanvas({ selectedId, playing, speed, onSelect, onFrame }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // live mirrors of props so the rAF loop never goes stale
  const stateRef = useRef({ selectedId, playing, speed });
  stateRef.current = { selectedId, playing, speed };
  const callbacksRef = useRef({ onSelect, onFrame });
  callbacksRef.current = { onSelect, onFrame };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars: Star[] = [];
    let shooters: Shooter[] = [];
    let nextShooter = 2.5;
    let simDays = 0;
    let last = performance.now();
    let raf = 0;
    let hoveredId: string | null = null;
    let mouseX = 0.5;
    let mouseY = 0.5;

    const view = { zoom: 1, wx: 0, wy: 0 };
    const screenBodies: { id: string; x: number; y: number; r: number }[] = [];

    const starHues = ["#cdd9f2", "#cdd9f2", "#cdd9f2", "#9fb4dd", "#ffe6b8", "#a8e8dc"];

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      // regenerate starfield
      const count = Math.min(560, Math.max(240, Math.round((w * h) / 2600)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        layer: Math.floor(Math.random() * 3),
        r: Math.random() < 0.85 ? Math.random() * 0.9 + 0.3 : Math.random() * 1.6 + 0.8,
        baseA: Math.random() * 0.5 + 0.25,
        phase: Math.random() * TAU,
        speed: Math.random() * 1.6 + 0.4,
        hue: starHues[Math.floor(Math.random() * starHues.length)],
      }));
    }

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    // ---------- interaction ----------
    function pickBody(px: number, py: number): string | null {
      let best: string | null = null;
      let bestD = Infinity;
      for (const b of screenBodies) {
        const thresh = Math.max(b.r + 9, 16);
        const d = Math.hypot(px - b.x, py - b.y);
        if (d < thresh && d < bestD) {
          bestD = d;
          best = b.id;
        }
      }
      return best;
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      mouseX = px / w;
      mouseY = py / h;
      hoveredId = pickBody(px, py);
      canvas!.style.cursor = hoveredId ? "pointer" : "default";
    }

    function onClick(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      const hit = pickBody(e.clientX - rect.left, e.clientY - rect.top);
      callbacksRef.current.onSelect(hit); // null click clears selection & camera
    }

    function onLeave() {
      hoveredId = null;
      canvas!.style.cursor = "default";
    }

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("pointerleave", onLeave);

    // ---------- drawing helpers ----------
    function worldToScreen(wx: number, wy: number, bs: number): [number, number] {
      // nudge the system left of the fact-file panel on desktop, up from the sheet on mobile
      const cx = w / 2 + (w >= 1024 ? -150 : 0);
      const cy = h / 2 - (w < 1024 ? 36 : 0);
      return [(wx - view.wx) * bs * view.zoom + cx, (wy - view.wy) * bs * view.zoom + cy];
    }

    function planetAngle(p: BodyData, days: number) {
      return p.startAngle - TAU * (days / p.orbitalPeriodDays);
    }

    function drawStars(t: number) {
      for (const s of stars) {
        const par = (s.layer + 1) * 6;
        const sx = s.x + (mouseX - 0.5) * par;
        const sy = s.y + (mouseY - 0.5) * par;
        const a = s.baseA * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx!.globalAlpha = a;
        ctx!.fillStyle = s.hue;
        ctx!.beginPath();
        ctx!.arc(sx, sy, s.r, 0, TAU);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function drawShooters(dt: number) {
      nextShooter -= dt;
      if (nextShooter <= 0 && shooters.length < 2) {
        nextShooter = 5 + Math.random() * 7;
        const fromLeft = Math.random() < 0.5;
        shooters.push({
          x: fromLeft ? -40 : w * (0.3 + Math.random() * 0.7),
          y: Math.random() * h * 0.4,
          vx: (fromLeft ? 1 : -1) * (260 + Math.random() * 200),
          vy: 130 + Math.random() * 120,
          life: 0,
          maxLife: 0.8 + Math.random() * 0.5,
        });
      }
      shooters = shooters.filter((s) => s.life < s.maxLife);
      for (const s of shooters) {
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const p = s.life / s.maxLife;
        const a = Math.sin(Math.PI * p) * 0.8;
        const tail = 0.14;
        const grad = ctx!.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
        grad.addColorStop(0, `rgba(230,240,255,${a})`);
        grad.addColorStop(1, "rgba(230,240,255,0)");
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = 1.4;
        ctx!.beginPath();
        ctx!.moveTo(s.x, s.y);
        ctx!.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
        ctx!.stroke();
      }
    }

    function drawReticle(x: number, y: number, r: number, t: number, strong: boolean) {
      const rr = r + 9 + Math.sin(t * 2.4) * 1.5;
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.strokeStyle = strong ? "rgba(242,181,68,0.95)" : "rgba(242,181,68,0.55)";
      ctx!.lineWidth = 1;
      ctx!.setLineDash([5, 7]);
      ctx!.lineDashOffset = -t * 14;
      ctx!.beginPath();
      ctx!.arc(0, 0, rr, 0, TAU);
      ctx!.stroke();
      ctx!.setLineDash([]);
      // corner ticks
      const tr = rr + 5;
      for (let i = 0; i < 4; i++) {
        const a = t * 0.5 + (i * Math.PI) / 2;
        ctx!.beginPath();
        ctx!.moveTo(Math.cos(a) * (tr - 4), Math.sin(a) * (tr - 4));
        ctx!.lineTo(Math.cos(a) * (tr + 3), Math.sin(a) * (tr + 3));
        ctx!.stroke();
      }
      ctx!.restore();
    }

    function drawRingsOfPlanet(p: BodyData, x: number, y: number, r: number, back: boolean) {
      if (!p.ring) return;
      const ring = p.ring;
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.rotate(ring.tilt);
      ctx!.scale(1, 0.34);
      const midR = ((ring.inner + ring.outer) / 2) * r;
      const lw = (ring.outer - ring.inner) * r;
      ctx!.beginPath();
      ctx!.arc(0, 0, midR, back ? Math.PI : 0, back ? TAU : Math.PI);
      ctx!.strokeStyle = ring.color;
      ctx!.globalAlpha = back ? 0.4 : 0.85;
      ctx!.lineWidth = lw;
      ctx!.stroke();
      // dark seam for depth
      ctx!.beginPath();
      ctx!.arc(0, 0, midR, back ? Math.PI : 0, back ? TAU : Math.PI);
      ctx!.strokeStyle = "#3a2f1c";
      ctx!.globalAlpha = back ? 0.15 : 0.3;
      ctx!.lineWidth = Math.max(1, lw * 0.18);
      ctx!.stroke();
      ctx!.globalAlpha = 1;
      ctx!.restore();
    }

    function drawPlanet(p: BodyData, x: number, y: number, r: number, sunX: number, sunY: number, t: number) {
      const isHover = hoveredId === p.id;
      const isSel = stateRef.current.selectedId === p.id;
      const rr = r * (isHover && !isSel ? 1.14 : 1);

      // atmosphere glow
      ctx!.save();
      ctx!.shadowColor = p.colors.glow;
      ctx!.shadowBlur = rr * (isSel ? 1.6 : 1.05);

      // shading toward the Sun
      const dx = sunX - x;
      const dy = sunY - y;
      const dl = Math.hypot(dx, dy) || 1;
      const lx = x + (dx / dl) * rr * 0.45;
      const ly = y + (dy / dl) * rr * 0.45;
      const grad = ctx!.createRadialGradient(lx, ly, rr * 0.12, x, y, rr * 1.05);
      grad.addColorStop(0, p.colors.light);
      grad.addColorStop(0.55, p.colors.base);
      grad.addColorStop(1, p.colors.dark);
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.arc(x, y, rr, 0, TAU);
      ctx!.fill();
      ctx!.restore();

      // cloud bands for giants
      if (p.bands) {
        ctx!.save();
        ctx!.beginPath();
        ctx!.arc(x, y, rr, 0, TAU);
        ctx!.clip();
        ctx!.translate(x, y);
        ctx!.rotate(p.id === "jupiter" ? -0.06 : 0.05);
        ctx!.fillStyle = "rgba(60,35,15,0.22)";
        const offsets = [-0.45, 0.05, 0.5];
        for (const o of offsets) {
          ctx!.fillRect(-rr, o * rr, rr * 2, rr * 0.16);
        }
        ctx!.fillStyle = "rgba(255,240,210,0.14)";
        ctx!.fillRect(-rr, -0.2 * rr, rr * 2, rr * 0.14);
        if (p.id === "jupiter") {
          ctx!.fillStyle = "rgba(200,80,50,0.5)";
          ctx!.beginPath();
          ctx!.ellipse(rr * 0.35, rr * 0.32, rr * 0.22, rr * 0.13, 0, 0, TAU);
          ctx!.fill();
        }
        ctx!.restore();
      }

      if (isHover || isSel) drawReticle(x, y, rr, t, isSel);
    }

    function drawLabel(p: BodyData, x: number, y: number, r: number, sunX: number, sunY: number) {
      const active = hoveredId === p.id || stateRef.current.selectedId === p.id;
      const dx = x - sunX;
      const dy = y - sunY;
      const dl = Math.hypot(dx, dy) || 1;
      const off = r + 15;
      let lx = x + (dx / dl) * off;
      let ly = y + (dy / dl) * off;
      // sun label sits below
      if (p.id === "sun") {
        lx = x;
        ly = y + r + 20;
      }
      ctx!.save();
      ctx!.font = '500 10px "IBM Plex Mono", monospace';
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      const trySpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
      if ("letterSpacing" in trySpacing) trySpacing.letterSpacing = "1.6px";
      ctx!.fillStyle = active ? "#f5d9a0" : "rgba(150,168,200,0.62)";
      if (active) {
        ctx!.shadowColor = "rgba(242,181,68,0.6)";
        ctx!.shadowBlur = 8;
      }
      ctx!.fillText(p.name.toUpperCase(), lx, ly);
      ctx!.restore();
    }

    // ---------- main loop ----------
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const t = now / 1000;
      const { playing: isPlaying, speed: spd, selectedId: sel } = stateRef.current;

      if (isPlaying) simDays += dt * spd;
      callbacksRef.current.onFrame(simDays);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // camera targets
      const bs = Math.min(w, h) / (WORLD_R * 2 + 90);
      let zoomT = 1;
      let wxT = 0;
      let wyT = 0;
      let selPlanet: BodyData | undefined;
      if (sel === "sun") {
        zoomT = 2.3;
      } else if (sel) {
        selPlanet = PLANETS.find((p) => p.id === sel);
        if (selPlanet) {
          zoomT = Math.min(3.2, Math.max(1.45, 240 / selPlanet.orbitR));
          const a = planetAngle(selPlanet, simDays);
          wxT = Math.cos(a) * selPlanet.orbitR;
          wyT = Math.sin(a) * selPlanet.orbitR;
        }
      }
      const ease = 1 - Math.pow(0.0018, dt); // framerate-independent smoothing
      view.zoom += (zoomT - view.zoom) * ease;
      view.wx += (wxT - view.wx) * ease;
      view.wy += (wyT - view.wy) * ease;

      drawStars(t);
      drawShooters(isPlaying ? dt : dt * 0.3);

      const [sunX, sunY] = worldToScreen(0, 0, bs);
      const Z = bs * view.zoom;

      // faint radial spokes
      ctx!.save();
      ctx!.strokeStyle = "rgba(120,150,205,0.05)";
      ctx!.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx!.beginPath();
        ctx!.moveTo(sunX + Math.cos(a) * 40 * Z * 0.3, sunY + Math.sin(a) * 40 * Z * 0.3);
        ctx!.lineTo(sunX + Math.cos(a) * (WORLD_R + 18) * Z, sunY + Math.sin(a) * (WORLD_R + 18) * Z);
        ctx!.stroke();
      }
      ctx!.restore();

      // orbit rings
      for (const p of PLANETS) {
        const active = hoveredId === p.id || sel === p.id;
        ctx!.beginPath();
        ctx!.arc(sunX, sunY, p.orbitR * Z, 0, TAU);
        ctx!.strokeStyle = active ? "rgba(242,181,68,0.5)" : "rgba(130,160,215,0.16)";
        ctx!.lineWidth = active ? 1.4 : 1;
        ctx!.stroke();
      }

      screenBodies.length = 0;

      // trails + planet positions
      const positions = PLANETS.map((p) => {
        const a = planetAngle(p, simDays);
        const wx = Math.cos(a) * p.orbitR;
        const wy = Math.sin(a) * p.orbitR;
        const [x, y] = worldToScreen(wx, wy, bs);
        return { p, a, x, y };
      });

      for (const { p, a, x, y } of positions) {
        const N = 22;
        const span = 0.8;
        for (let i = 0; i < N; i++) {
          const a0 = a + (i / N) * span;
          const a1 = a + ((i + 1) / N) * span;
          const f = 1 - i / N;
          ctx!.beginPath();
          ctx!.moveTo(sunX + Math.cos(a0) * p.orbitR * Z, sunY + Math.sin(a0) * p.orbitR * Z);
          ctx!.lineTo(sunX + Math.cos(a1) * p.orbitR * Z, sunY + Math.sin(a1) * p.orbitR * Z);
          ctx!.strokeStyle = p.colors.glow;
          ctx!.globalAlpha = f * f * 0.4;
          ctx!.lineWidth = Math.max(0.6, p.renderR * Z * 0.32 * f);
          ctx!.stroke();
        }
      }
      ctx!.globalAlpha = 1;

      // Sun
      const sunR = SUN.renderR * Z;
      const pulse = 1 + Math.sin(t * 1.8) * 0.02;
      const glowR = sunR * (3.6 + Math.sin(t * 1.3) * 0.35);
      let g = ctx!.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, glowR);
      g.addColorStop(0, `rgba(255,179,71,${0.3 / Math.sqrt(view.zoom)})`);
      g.addColorStop(0.45, "rgba(255,138,61,0.1)");
      g.addColorStop(1, "rgba(255,138,61,0)");
      ctx!.fillStyle = g;
      ctx!.beginPath();
      ctx!.arc(sunX, sunY, glowR, 0, TAU);
      ctx!.fill();

      g = ctx!.createRadialGradient(sunX - sunR * 0.25, sunY - sunR * 0.25, sunR * 0.1, sunX, sunY, sunR * pulse);
      g.addColorStop(0, "#fff6d8");
      g.addColorStop(0.5, "#ffd27a");
      g.addColorStop(0.85, "#ff9a3d");
      g.addColorStop(1, "#e2701f");
      ctx!.save();
      ctx!.shadowColor = "#ffb347";
      ctx!.shadowBlur = sunR * 0.9;
      ctx!.fillStyle = g;
      ctx!.beginPath();
      ctx!.arc(sunX, sunY, sunR * pulse, 0, TAU);
      ctx!.fill();
      ctx!.restore();

      screenBodies.push({ id: "sun", x: sunX, y: sunY, r: sunR });
      if (hoveredId === "sun" || sel === "sun") drawReticle(sunX, sunY, sunR * pulse, t, sel === "sun");

      // planets (rings behind → body → rings in front)
      for (const { p, x, y } of positions) {
        const r = p.renderR * Z;
        if (p.ring) drawRingsOfPlanet(p, x, y, r, true);
        drawPlanet(p, x, y, r, sunX, sunY, t);
        if (p.ring) drawRingsOfPlanet(p, x, y, r, false);

        // Earth's moon
        if (p.hasMoon) {
          const ma = TAU * (simDays / 27.32);
          const mr = r * 2.05;
          const mx = x + Math.cos(ma) * mr;
          const my = y + Math.sin(ma) * mr * 0.9;
          ctx!.fillStyle = "#c9cfdd";
          ctx!.globalAlpha = 0.9;
          ctx!.beginPath();
          ctx!.arc(mx, my, Math.max(1.4, r * 0.22), 0, TAU);
          ctx!.fill();
          ctx!.globalAlpha = 1;
        }

        screenBodies.push({ id: p.id, x, y, r });
      }

      // labels
      for (const { p, x, y } of positions) {
        drawLabel(p, x, y, p.renderR * Z, sunX, sunY);
      }
      drawLabel(SUN, sunX, sunY, sunR, sunX, sunY);
    }

    raf = requestAnimationFrame((n) => {
      last = n;
      frame(n);
    });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={canvasRef} className="block" aria-label="Interactive map of the Solar System" role="img" />
    </div>
  );
}
