import type { MutableRefObject } from "react";
import { SPEED_PRESETS } from "../data/planets";

interface Props {
  playing: boolean;
  onTogglePlay: () => void;
  speed: number;
  onSpeedChange: (v: number) => void;
  onResetView: () => void;
  hasSelection: boolean;
  clockRef: MutableRefObject<HTMLSpanElement | null>;
}

export default function Controls({
  playing,
  onTogglePlay,
  speed,
  onSpeedChange,
  onResetView,
  hasSelection,
  clockRef,
}: Props) {
  return (
    <div className="hud-corners pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 border border-hairline bg-panel/90 px-4 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-sm sm:flex-nowrap">
      {/* play / pause */}
      <button
        onClick={onTogglePlay}
        aria-label={playing ? "Pause simulation" : "Play simulation"}
        className="group flex h-11 w-11 shrink-0 items-center justify-center border border-solar/60 bg-solar/10 text-solar transition-all hover:bg-solar hover:text-void active:scale-95"
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="1" width="3.6" height="12" />
            <rect x="8.4" y="1" width="3.6" height="12" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M3 1.2 12.4 7 3 12.8z" />
          </svg>
        )}
      </button>

      {/* status */}
      <div className="hidden w-16 flex-col md:flex">
        <span
          className={`flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] ${
            playing ? "text-glacier" : "text-signal"
          }`}
        >
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${playing ? "bg-glacier live-dot" : "bg-signal hold-dot"}`} />
          {playing ? "LIVE" : "HOLD"}
        </span>
        <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-faint">sim state</span>
      </div>

      <div className="hidden h-9 w-px bg-hairline sm:block" />

      {/* speed presets */}
      <div>
        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-faint">
          Sim rate · <span className="text-solar">{speed} days/s</span>
        </div>
        <div className="flex divide-x divide-hairline border border-hairline bg-abyss/70">
          {SPEED_PRESETS.map((v) => (
            <button
              key={v}
              onClick={() => onSpeedChange(v)}
              className={`px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                speed === v
                  ? "bg-solar font-semibold text-void"
                  : "text-dim hover:bg-hairline/50 hover:text-ink"
              }`}
              aria-pressed={speed === v}
            >
              {v}×
            </button>
          ))}
        </div>
      </div>

      <div className="hidden h-9 w-px bg-hairline sm:block" />

      {/* mission clock */}
      <div>
        <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-faint">Mission clock</div>
        <div className="flex items-center gap-2 border border-hairline bg-abyss/70 px-3 py-1.5">
          <span ref={clockRef} className="font-mono text-[13px] font-medium tabular-nums tracking-wider text-glacier">
            Y000 · D000
          </span>
        </div>
      </div>

      {/* reset camera */}
      <button
        onClick={onResetView}
        disabled={!hasSelection}
        className="ml-auto flex h-11 items-center gap-2 border border-hairline bg-abyss/70 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-dim transition-colors enabled:hover:border-hairline-bright enabled:hover:text-ink disabled:opacity-35"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="7" cy="7" r="4.2" />
          <path d="M7 0v3M7 11v3M0 7h3M11 7h3" />
        </svg>
        <span className="hidden sm:inline">Reset view</span>
      </button>
    </div>
  );
}
