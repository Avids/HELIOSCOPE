import type { MutableRefObject } from "react";
import { ALL_BODIES, PLANETS, formatNumber, formatPeriod, type BodyData } from "../data/planets";

interface Props {
  selected: BodyData | null;
  onSelect: (id: string) => void;
  ringRef: MutableRefObject<SVGCircleElement | null>;
  ringTextRef: MutableRefObject<HTMLSpanElement | null>;
}

const RING_C = 2 * Math.PI * 24;

function Sphere({ body, size }: { body: BodyData; size: number }) {
  const { light, base, dark } = body.colors;
  const isSun = body.id === "sun";
  return (
    <div className="relative" style={{ width: size, height: size }}>
      {body.ring && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border"
          style={{
            width: size * 2.1,
            height: size * 2.1,
            borderColor: body.ring.color,
            opacity: 0.75,
            transform: `translate(-50%,-50%) rotate(${body.ring.tilt}rad) scaleY(0.34)`,
            borderWidth: Math.max(2, size * 0.09),
          }}
        />
      )}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 28%, ${light} 0%, ${base} 52%, ${dark} 100%)`,
          boxShadow: isSun
            ? `0 0 34px 6px rgba(255,170,60,0.55), inset -6px -8px 18px rgba(180,70,0,0.5)`
            : `0 0 26px 2px ${body.colors.glow}44, inset -8px -10px 22px rgba(0,0,0,0.55)`,
        }}
      />
    </div>
  );
}

function Stat({ label, value, sub, delay }: { label: string; value: string; sub?: string; delay: number }) {
  return (
    <div className="stat-pop border border-hairline bg-abyss/60 px-3 py-2.5" style={{ animationDelay: `${delay}ms` }}>
      <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">{label}</div>
      <div className="mt-1 text-[15px] font-semibold leading-tight text-ink">{value}</div>
      {sub && <div className="mt-0.5 font-mono text-[10px] text-dim">{sub}</div>}
    </div>
  );
}

export default function InfoPanel({ selected, onSelect, ringRef, ringTextRef }: Props) {
  const earth = PLANETS.find((p) => p.id === "earth")!;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-panel/90 backdrop-blur-sm">
      {/* strip header */}
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-dim">
          {selected ? "Body factfile" : "System overview"}
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-glacier">
          <span className="inline-block h-1.5 w-1.5 bg-glacier live-dot" />
          TRACKING
        </span>
      </div>

      {!selected ? (
        /* ---------------- overview ---------------- */
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <h2 className="font-display text-xl font-bold leading-snug text-ink">
            Eight worlds,
            <br />
            <span className="text-solar">one star.</span>
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-dim">
            Every dot on the map is live, orbiting at its true relative pace. Click a planet — or pick one from the
            manifest below — to pull up its factfile. The camera will fly out and track it for you.
          </p>

          <div className="mt-5 border border-hairline bg-abyss/50 p-3">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Primary</span>
              <span className="font-mono text-[10px] text-solar">G2V STAR</span>
            </div>
            <button
              onClick={() => onSelect("sun")}
              className="group mt-2 flex w-full items-center gap-3 text-left"
            >
              <span
                className="inline-block h-4 w-4 shrink-0 rounded-full"
                style={{
                  background: "radial-gradient(circle at 32% 30%, #fff3c4, #ffcf6e 55%, #ff8a3d)",
                  boxShadow: "0 0 12px rgba(255,179,71,0.7)",
                }}
              />
              <span className="flex-1 text-sm font-semibold text-ink group-hover:text-solar">Sun</span>
              <span className="font-mono text-[10px] text-faint group-hover:text-dim">99.86% of mass</span>
            </button>
          </div>

          <div className="mt-3 border border-hairline bg-abyss/50 p-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Planetary manifest</div>
            <ul className="mt-2 divide-y divide-hairline/70">
              {PLANETS.map((p, i) => (
                <li key={p.id} className="anim-rise" style={{ animationDelay: `${i * 45}ms` }}>
                  <button
                    onClick={() => onSelect(p.id)}
                    className="group flex w-full items-center gap-3 py-2 text-left"
                  >
                    <span className="w-5 text-right font-mono text-[10px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full transition-transform group-hover:scale-125"
                      style={{ background: p.colors.base, boxShadow: `0 0 8px ${p.colors.glow}88` }}
                    />
                    <span className="flex-1 text-sm font-medium text-ink transition-colors group-hover:text-solar">
                      {p.name}
                    </span>
                    <span className="font-mono text-[10px] text-faint">
                      {p.orbitalPeriodDays < 1000
                        ? `${p.orbitalPeriodDays} d`
                        : `${(p.orbitalPeriodDays / 365.25).toFixed(1)} y`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 font-mono text-[10px] leading-relaxed text-faint">
            NOTE — orbital spacing is compressed so all eight worlds fit on one chart. Relative speeds are true.
          </p>
        </div>
      ) : (
        /* ---------------- factfile ---------------- */
        <div key={selected.id} className="flex-1 overflow-y-auto px-4 py-5">
          <div className="flex items-start gap-4">
            <div className="anim-rise pt-1" style={{ animationDelay: "60ms" }}>
              <Sphere body={selected} size={selected.id === "sun" ? 84 : 72} />
            </div>
            <div className="anim-rise min-w-0 flex-1" style={{ animationDelay: "120ms" }}>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-solar">
                {selected.id === "sun" ? "Star · Sol" : `Planet · ${selected.distanceAU} AU`}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold leading-none text-ink">{selected.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-dim">{selected.tagline}</p>
            </div>
          </div>

          {selected.id !== "sun" && (
            <div className="anim-rise mt-5 flex items-center gap-4 border border-hairline bg-abyss/60 px-4 py-3" style={{ animationDelay: "180ms" }}>
              <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0 -rotate-90">
                <circle cx="28" cy="28" r="24" fill="none" stroke="#1b2740" strokeWidth="4" />
                <circle
                  ref={ringRef}
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="#f2b544"
                  strokeWidth="4"
                  strokeLinecap="butt"
                  strokeDasharray={RING_C}
                  strokeDashoffset={RING_C}
                />
              </svg>
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Orbit progress</div>
                <div className="mt-0.5 font-display text-lg font-bold text-solar">
                  <span ref={ringTextRef}>0</span>%
                </div>
                <div className="font-mono text-[10px] text-dim">of one full lap around the Sun</div>
              </div>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Stat
              label="Diameter"
              value={`${formatNumber(selected.diameterKm)} km`}
              sub={
                selected.id === "sun"
                  ? "109 × Earth"
                  : `${(selected.diameterKm / earth.diameterKm).toFixed(2)} × Earth`
              }
              delay={200}
            />
            <Stat
              label="Dist. from Sun"
              value={selected.id === "sun" ? "—" : `${selected.distanceMKm} M km`}
              sub={selected.id === "sun" ? "you are here" : `${selected.distanceAU} AU`}
              delay={250}
            />
            <Stat
              label="Orbital period"
              value={selected.id === "sun" ? "—" : formatPeriod(selected.orbitalPeriodDays)}
              sub={selected.id === "sun" ? "—" : "one year, locally"}
              delay={300}
            />
            <Stat label="Day length" value={selected.dayLength} sub="one full spin" delay={350} />
            <Stat
              label="Mean temp"
              value={selected.meanTempC}
              sub={selected.id === "sun" ? "core: 15 M °C" : "cloud-top / surface"}
              delay={400}
            />
            <Stat
              label="Moons"
              value={selected.id === "sun" ? "8 planets" : String(selected.moons)}
              sub={selected.id === "sun" ? "in orbit" : "confirmed"}
              delay={450}
            />
          </div>

          {selected.id !== "sun" && (
            <div className="anim-rise mt-4" style={{ animationDelay: "480ms" }}>
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
                <span>Diameter · log scale</span>
                <span>Mercury → Jupiter</span>
              </div>
              <div className="mt-1.5 h-2 w-full bg-abyss">
                <div
                  className="h-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${
                      ((Math.log10(selected.diameterKm) - Math.log10(4879)) /
                        (Math.log10(139820) - Math.log10(4879))) *
                        96 +
                      4
                    }%`,
                    background: `linear-gradient(90deg, ${selected.colors.dark}, ${selected.colors.base})`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="anim-rise mt-5 border-l-2 border-solar bg-solar/[0.06] px-3.5 py-3" style={{ animationDelay: "540ms" }}>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-solar">Field note</div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/90">{selected.fact}</p>
          </div>

          <div className="anim-rise mt-4 flex items-center justify-between font-mono text-[10px] text-faint" style={{ animationDelay: "600ms" }}>
            <span>TYPE — {selected.type}</span>
            <span>SRC — NASA FACT SHEET</span>
          </div>
        </div>
      )}

      {/* footer */}
      <div className="border-t border-hairline px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
        {selected ? "Click empty space to release camera" : `${ALL_BODIES.length} bodies · click to inspect`}
      </div>
    </div>
  );
}
