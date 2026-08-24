import { useCallback, useEffect, useRef, useState } from "react";
import OrbitCanvas from "./components/OrbitCanvas";
import InfoPanel from "./components/InfoPanel";
import Controls from "./components/Controls";
import ScaleSection from "./components/ScaleSection";
import {
  ALL_BODIES,
  DEFAULT_SPEED,
  PLANETS,
  SPEED_PRESETS,
  formatMissionClock,
} from "./data/planets";

const RING_C = 2 * Math.PI * 24;

function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="17" cy="17" r="4.2" fill="#ffcf6e" />
      <circle cx="17" cy="17" r="4.2" fill="none" stroke="#ff8a3d" strokeWidth="1" opacity="0.8" />
      <ellipse cx="17" cy="17" rx="13.5" ry="6.5" stroke="#f2b544" strokeWidth="1.2" transform="rotate(-18 17 17)" />
      <ellipse cx="17" cy="17" rx="13.5" ry="6.5" stroke="#6fd6c3" strokeWidth="0.8" opacity="0.5" transform="rotate(24 17 17)" />
      <circle cx="28.4" cy="11.6" r="2" fill="#6fd6c3" />
    </svg>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);

  const clockRef = useRef<HTMLSpanElement | null>(null);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const ringTextRef = useRef<HTMLSpanElement | null>(null);
  const lastClock = useRef("");
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  const selected = selectedId ? ALL_BODIES.find((b) => b.id === selectedId) ?? null : null;

  // mission clock + orbit progress, driven by the canvas loop without re-rendering React
  const handleFrame = useCallback((days: number) => {
    const s = formatMissionClock(days);
    if (clockRef.current && s !== lastClock.current) {
      lastClock.current = s;
      clockRef.current.textContent = s;
    }
    const sel = selectedRef.current;
    if (sel && sel !== "sun" && ringRef.current && ringTextRef.current) {
      const p = PLANETS.find((pl) => pl.id === sel);
      if (p) {
        const frac = (((days % p.orbitalPeriodDays) / p.orbitalPeriodDays) + 1) % 1;
        ringRef.current.setAttribute("stroke-dashoffset", String(RING_C * (1 - frac)));
        ringTextRef.current.textContent = String(Math.floor(frac * 100));
      }
    }
  }, []);

  // keyboard control
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && ["BUTTON", "INPUT", "TEXTAREA", "A", "SELECT"].includes(t.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "ArrowRight" || e.key === "]") {
        setSpeed((s) => SPEED_PRESETS[Math.min(SPEED_PRESETS.length - 1, SPEED_PRESETS.indexOf(s) + 1)]);
      } else if (e.key === "ArrowLeft" || e.key === "[") {
        setSpeed((s) => SPEED_PRESETS[Math.max(0, SPEED_PRESETS.indexOf(s) - 1)]);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="space-backdrop relative min-h-screen">
      {/* ============ STAGE ============ */}
      <section className="grain relative h-[100svh] min-h-[600px] overflow-hidden">
        <OrbitCanvas
          selectedId={selectedId}
          playing={playing}
          speed={speed}
          onSelect={setSelectedId}
          onFrame={handleFrame}
        />
        <div className="vignette pointer-events-none absolute inset-0" />

        {/* header HUD */}
        <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-4 py-4 sm:px-6">
          <div className="pointer-events-auto flex items-center gap-3">
            <Logo />
            <div>
              <h1 className="font-display text-lg font-extrabold leading-none tracking-wide text-ink sm:text-xl">
                HELIO<span className="text-solar">SCOPE</span>
              </h1>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.3em] text-dim">
                Interactive orrery · Sol system
              </p>
            </div>
          </div>
          <div className="pointer-events-auto hidden flex-col items-end gap-1 sm:flex lg:mr-[368px]">
            <span
              className={`flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] tracking-[0.22em] ${
                playing ? "border-glacier/40 text-glacier" : "border-signal/40 text-signal"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-glacier live-dot" : "bg-signal hold-dot"}`} />
              {playing ? "ORBITS RUNNING" : "ORBITS HELD"}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-faint">
              1 star · 8 planets · periods true
            </span>
          </div>
        </header>

        {/* fact-file panel */}
        <aside
          className={`absolute z-30 border-hairline transition-transform duration-500 ease-out max-lg:inset-x-0 max-lg:bottom-0 max-lg:max-h-[52%] max-lg:border-t lg:top-0 lg:right-0 lg:bottom-0 lg:w-[352px] lg:border-l ${
            selected ? "max-lg:translate-y-0" : "max-lg:translate-y-full lg:translate-y-0"
          }`}
        >
          <InfoPanel selected={selected} onSelect={setSelectedId} ringRef={ringRef} ringTextRef={ringTextRef} />
        </aside>

        {/* mission controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4 sm:bottom-5 lg:right-[352px]">
          <Controls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            speed={speed}
            onSpeedChange={setSpeed}
            onResetView={() => setSelectedId(null)}
            hasSelection={selectedId !== null}
            clockRef={clockRef}
          />
        </div>

        {/* first-visit hint */}
        <div className="hint-toast pointer-events-none absolute inset-x-0 bottom-24 z-20 flex justify-center px-6 sm:bottom-28 lg:right-[352px]">
          <p className="border border-hairline bg-abyss/80 px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-dim backdrop-blur-sm">
            Click a planet to inspect it · <span className="text-solar">Space</span> pauses ·{" "}
            <span className="text-solar">← →</span> shift time
          </p>
        </div>
      </section>

      {/* ============ FIELD NOTES ============ */}
      <ScaleSection />

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-hairline px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <div className="font-display text-sm font-bold tracking-wide text-ink">
                HELIO<span className="text-solar">SCOPE</span>
              </div>
              <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-faint">
                A learning demo of the Solar System
              </div>
            </div>
          </div>
          <p className="max-w-md font-mono text-[10px] leading-relaxed text-faint">
            Orbital spacing compressed for legibility — relative periods, sizes and data from NASA's planetary fact
            sheet. Scroll back up and give Neptune a click; it's a long trip.
          </p>
        </div>
      </footer>
    </div>
  );
}
