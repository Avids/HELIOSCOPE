import { PLANETS, formatNumber } from "../data/planets";
import { useReveal } from "../hooks/useReveal";

const LOG = Math.log10;

function diameterPct(km: number) {
  return ((LOG(km) - LOG(4879)) / (LOG(139820) - LOG(4879))) * 92 + 8;
}
function periodPct(days: number) {
  return ((LOG(days) - LOG(88)) / (LOG(60190) - LOG(88))) * 92 + 8;
}
function auPct(au: number) {
  return ((LOG(au) - LOG(0.39)) / (LOG(30.1) - LOG(0.39))) * 94 + 3;
}

function ChartRow({
  name,
  pct,
  color,
  dark,
  value,
  delay,
}: {
  name: string;
  pct: number;
  color: string;
  dark: string;
  value: string;
  delay: number;
}) {
  return (
    <div className="group grid grid-cols-[64px_1fr_112px] items-center gap-3 sm:grid-cols-[84px_1fr_130px]">
      <span className="font-mono text-[10px] uppercase tracking-wider text-dim transition-colors group-hover:text-solar">
        {name}
      </span>
      <div className="h-3 border border-hairline/70 bg-abyss/80">
        <div
          className="reveal-bar h-full"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${dark}, ${color})`,
            boxShadow: `0 0 10px ${color}33`,
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
      <span className="text-right font-mono text-[10px] tabular-nums text-faint transition-colors group-hover:text-ink">
        {value}
      </span>
    </div>
  );
}

export default function ScaleSection() {
  const revealA = useReveal<HTMLDivElement>();
  const revealB = useReveal<HTMLDivElement>();
  const revealC = useReveal<HTMLDivElement>();
  const revealHead = useReveal<HTMLDivElement>(0.3);

  return (
    <section className="relative mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-8">
      {/* header */}
      <div ref={revealHead} className="reveal">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-solar">Field notes</span>
          <span className="h-px flex-1 bg-hairline" />
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-faint">Scale & motion</span>
        </div>
        <h2 className="mt-5 max-w-2xl font-display text-3xl font-bold leading-tight text-ink sm:text-[2.6rem] sm:leading-[1.12]">
          How to read <span className="text-solar">this map.</span>
        </h2>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* left rail */}
        <div className="lg:col-span-4">
          <p className="reveal text-[15px] leading-relaxed text-dim" ref={useReveal<HTMLParagraphElement>()}>
            A true-scale Solar System wouldn't fit on a screen — if the Sun were a beach ball, Neptune would orbit
            three kilometres away. So the orrery <span className="text-ink">compresses distances</span> while keeping
            the one thing that matters for motion: every planet's <span className="text-ink">true orbital period</span>.
          </p>
          <div ref={useReveal<HTMLDivElement>()} className="reveal hud-corners hud-corners-dim mt-6 border border-hairline bg-panel/70 p-5">
            <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-faint">Kepler's third law</div>
            <div className="mt-3 font-display text-3xl font-bold text-glacier">
              T<sup className="text-lg">2</sup> ∝ a<sup className="text-lg">3</sup>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-dim">
              The square of a planet's year grows with the cube of its distance. Square Mercury's 88-day year against
              Neptune's 165 — the law holds for every world on the chart, and it's why outer planets visibly crawl.
            </p>
          </div>
          <p className="mt-5 font-mono text-[10px] leading-relaxed text-faint">
            * Bar lengths use a logarithmic scale. Jupiter is really 11× Earth's width; a Neptunian year is really 684×
            a Mercurian one.
          </p>
        </div>

        {/* charts */}
        <div className="space-y-10 lg:col-span-8">
          <div ref={revealA} className="reveal">
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">Diameter</h3>
              <span className="font-mono text-[10px] text-faint">km, log scale</span>
            </div>
            <div className="space-y-2 border border-hairline bg-panel/50 p-4 sm:p-5">
              {PLANETS.map((p, i) => (
                <ChartRow
                  key={p.id}
                  name={p.name}
                  pct={diameterPct(p.diameterKm)}
                  color={p.colors.base}
                  dark={p.colors.dark}
                  value={`${formatNumber(p.diameterKm)} km`}
                  delay={i * 70}
                />
              ))}
            </div>
          </div>

          <div ref={revealB} className="reveal">
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">Length of year</h3>
              <span className="font-mono text-[10px] text-faint">orbital period, log scale</span>
            </div>
            <div className="space-y-2 border border-hairline bg-panel/50 p-4 sm:p-5">
              {PLANETS.map((p, i) => (
                <ChartRow
                  key={p.id}
                  name={p.name}
                  pct={periodPct(p.orbitalPeriodDays)}
                  color={p.colors.glow}
                  dark={p.colors.dark}
                  value={
                    p.orbitalPeriodDays < 1000
                      ? `${p.orbitalPeriodDays} days`
                      : `${formatNumber(p.orbitalPeriodDays)} d`
                  }
                  delay={i * 70}
                />
              ))}
            </div>
          </div>

          {/* distance ladder */}
          <div ref={revealC} className="reveal">
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">Distance ladder</h3>
              <span className="font-mono text-[10px] text-faint">AU from the Sun, log scale</span>
            </div>
            <div className="relative h-28 border border-hairline bg-panel/50 px-2">
              <div className="absolute left-2 right-2 top-1/2 h-px bg-hairline-bright" />
              {/* Sun anchor */}
              <div className="absolute left-2 top-1/2 -translate-y-1/2">
                <span
                  className="block h-3.5 w-3.5 rounded-full"
                  style={{
                    background: "radial-gradient(circle at 35% 30%, #fff3c4, #ffcf6e 55%, #ff8a3d)",
                    boxShadow: "0 0 14px rgba(255,179,71,0.8)",
                  }}
                />
              </div>
              {PLANETS.map((p, i) => (
                <div
                  key={p.id}
                  className="group absolute top-1/2"
                  style={{ left: `calc(0.5rem + ${auPct(p.distanceAU)}% * 0.97)` }}
                >
                  <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-hairline group-hover:bg-solar/60" />
                  <span
                    className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-200 group-hover:scale-150"
                    style={{ background: p.colors.base, boxShadow: `0 0 10px ${p.colors.glow}aa` }}
                  />
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-wide transition-colors group-hover:text-solar ${
                      i % 2 === 0 ? "bottom-2 text-dim" : "top-2 text-dim"
                    }`}
                  >
                    {p.name.slice(0, 3).toUpperCase()} {p.distanceAU}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
