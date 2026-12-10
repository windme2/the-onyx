import Link from "next/link";
import { sunsetTimes } from "@/lib/data";
import { Reveal } from "./reveal";

// Quadratic arc the sun travels across the window; the sun sits at t = 0.82 (dropping toward the river).
const ARC = "M20 120 Q160 -20 300 120";
const SUN = { x: 250, y: 79 };

const slots = [
  { time: "17:30", mood: "Sunset", note: "Seated as the sun drops behind the river bend", hot: true },
  { time: "18:00", mood: "Golden hour", note: "Last light on the water and the temple spires", hot: false },
  { time: "18:30", mood: "Blue hour", note: "The skyline switches on along the Chao Phraya", hot: false },
];

export function SunsetPanel() {
  return (
    <Reveal delay={120} className="sunset-panel">
      <div className="rounded-3xl border border-pearl/15 bg-night/55 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md sm:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs font-medium tracking-[0.16em] text-pearl/70 uppercase">Tonight from Level 61</p>
          <p className="text-xs text-mist">West-facing</p>
        </div>

        <svg viewBox="0 0 320 140" className="mt-5 w-full overflow-visible" aria-hidden="true">
          <defs>
            <radialGradient id="sun-glow">
              <stop offset="0%" stopColor="var(--color-amber)" stopOpacity="0.55" />
              <stop offset="100%" stopColor="var(--color-amber)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sun-path" x1="0" x2="1">
              <stop offset="0%" stopColor="var(--color-champagne)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--color-amber)" />
            </linearGradient>
          </defs>
          <path d={ARC} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeDasharray="2 5" className="text-pearl" />
          <path
            d={ARC}
            pathLength={1}
            fill="none"
            stroke="url(#sun-path)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="0.82 1"
            className="sun-arc"
          />
          <line x1="0" x2="320" y1="120" y2="120" stroke="currentColor" strokeOpacity="0.25" className="text-pearl" />
          <g className="sun-dot">
            <circle cx={SUN.x} cy={SUN.y} r="26" fill="url(#sun-glow)" />
            <circle cx={SUN.x} cy={SUN.y} r="5.5" fill="var(--color-amber)" />
          </g>
          <text x="20" y="136" className="fill-mist text-[9px]" textAnchor="start">17:00</text>
          <text x="160" y="136" className="fill-mist text-[9px]" textAnchor="middle">Sunset 17:50 – 18:20</text>
          <text x="300" y="136" className="fill-mist text-[9px]" textAnchor="end">19:00</text>
        </svg>

        <ul className="mt-6 divide-y divide-pearl/10 border-t border-pearl/10">
          {slots.map((slot) => (
            <li key={slot.time}>
              <Link
                href={`/reserve?time=${slot.time}`}
                className="group flex min-h-16 items-center gap-4 py-3 transition-colors"
              >
                <span className="w-14 shrink-0 font-display text-2xl tabular-nums text-pearl transition-colors group-hover:text-champagne">
                  {slot.time}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-pearl">
                    {slot.mood}
                    {sunsetTimes.includes(slot.time) && slot.hot && (
                      <span className="rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 text-[0.6875rem] font-medium text-amber">
                        Fills first
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-mist">{slot.note}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="text-champagne/70 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-champagne"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
