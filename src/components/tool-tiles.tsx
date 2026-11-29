import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/scroll-reveal";

/**
 * The calculators and references as a mosaic of black tiles, after the
 * "where it runs" tiles on vimina.ai: each tile is a small drawing of the
 * tool in black glass (panes with a hairline edge, lines of text as grey
 * bars, white for what matters, cyan for the answer), its name and one
 * line at the foot. The cyan warms up under the mouse.
 */

export type Tool = { tag: string; title: string; description: string };

const FACE = "rgba(255,255,255,0.035)";
const EDGE = "rgba(255,255,255,0.16)";
const BAR = "rgba(255,255,255,0.16)";
const TX = "rgba(255,255,255,0.86)";
const DIM = "rgba(255,255,255,0.5)";
const CYAN = "#00d4ff";
const MONO = { fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace" };
const SANS = { fontFamily: "inherit" };

/* the drawing for each tool, by its tag */
const SCENES: Record<string, ReactNode> = {
  REST: <RestScene />,
  SLOT: <SlotScene />,
  TEMP: <TempScene />,
  TIME: <TimeScene />,
  REF: <MetricScene />,
};

/* the first two tiles take half a row each, the other three a third */
const SPAN = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "md:col-span-2 lg:col-span-2"];

export function ToolTiles({ tools }: { tools: Tool[] }) {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-6">
      {tools.map((t, i) => (
        <ScrollReveal key={t.tag} delay={60 * (i % 3)} className={`tool-tile group relative isolate flex flex-col overflow-hidden bg-black text-white lg:min-h-[31rem] ${SPAN[i]}`}>
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%)]" />
          <span aria-hidden="true" className="tool-glow absolute right-6 top-6 h-2 w-2 bg-accent-cyan shadow-[0_0_14px_rgba(0,212,255,0.8)]" />
          <div aria-hidden="true" className="relative aspect-[2/1] w-full lg:aspect-auto lg:flex-1">
            <svg viewBox="24 12 432 216" className="tool-scene absolute inset-0 size-full p-3 sm:p-8" preserveAspectRatio="xMidYMid meet">
              {SCENES[t.tag]}
            </svg>
          </div>
          <div className="p-6 pt-2 sm:p-7 sm:pt-2">
            <p className="font-mono text-[12px] tracking-[0.12em] text-accent-cyan">{t.tag}</p>
            <h3 className="mt-2 text-[clamp(1.375rem,1.9vw,1.75rem)] font-normal leading-[1.15] tracking-[-0.025em]">{t.title}</h3>
            <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.55] text-white/65">{t.description}</p>
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
}

/** a rest window cut into three periods with a few minutes between, the first wake-up marked */
function RestScene() {
  const x0 = 40;
  const w = 400;
  const min = w / 280;
  const seg = 90 * min;
  const gap = 5 * min;
  const xs = [x0, x0 + seg + gap, x0 + 2 * (seg + gap)];
  return (
    <g>
      <text x={x0} y={46} fill={DIM} fontSize={14} style={SANS}>Rest window</text>
      <text x={x0 + w} y={46} fill={TX} fontSize={15} textAnchor="end" style={MONO}>04:40</text>
      {xs.map((x, i) => (
        <g key={x}>
          <rect x={x} y={92} width={seg} height={34} fill={i === 0 ? "rgba(255,255,255,0.88)" : FACE} stroke={i === 0 ? "none" : EDGE} />
          <text x={x + 12} y={114} fill={i === 0 ? "#000" : TX} fontSize={13} style={MONO}>1:30</text>
          <text x={x} y={148} fill={DIM} fontSize={12} style={SANS}>Period {i + 1}</text>
        </g>
      ))}
      <text x={x0} y={78} fill={DIM} fontSize={12} style={MONO}>01:00</text>
      <text x={x0 + w} y={78} fill={DIM} fontSize={12} textAnchor="end" style={MONO}>05:40</text>
      <g className="tool-glow">
        <line x1={x0 + seg} y1={86} x2={x0 + seg} y2={176} stroke={CYAN} strokeWidth={1.5} />
        <text x={x0 + seg + 8} y={176} fill={CYAN} fontSize={13} style={MONO}>Wake 02:30</text>
      </g>
    </g>
  );
}

/** the times around a slot: boarding, doors, STD, TOBT and the CTOT, the taxi between */
function SlotScene() {
  const y = 128;
  const marks: { x: number; label: string; time?: string; up: boolean }[] = [
    { x: 60, label: "Boarding", up: true },
    { x: 150, label: "Doors", up: false },
    { x: 235, label: "STD", time: "14:30", up: true },
    { x: 320, label: "TOBT", up: false },
  ];
  return (
    <g>
      <line x1={30} y1={y} x2={450} y2={y} stroke={EDGE} />
      {marks.map((m) => (
        <g key={m.label}>
          <line x1={m.x} y1={y - 8} x2={m.x} y2={y + 8} stroke="rgba(255,255,255,0.6)" />
          <text x={m.x} y={m.up ? y - 46 : y + 34} fill={DIM} fontSize={12} textAnchor="middle" style={SANS}>{m.label}</text>
          {m.time ? (
            <text x={m.x} y={m.up ? y - 24 : y + 56} fill={TX} fontSize={14} textAnchor="middle" style={MONO}>{m.time}</text>
          ) : (
            <rect x={m.x - 20} y={m.up ? y - 34 : y + 44} width={40} height={4} fill={BAR} />
          )}
        </g>
      ))}
      {/* the taxi, from off-block to the slot */}
      <path d={`M320 ${y + 72} V${y + 80} H420 V${y + 72}`} fill="none" stroke={EDGE} />
      <text x={370} y={y + 98} fill={DIM} fontSize={12} textAnchor="middle" style={SANS}>Taxi</text>
      <g className="tool-glow">
        <rect x={386} y={y - 64} width={68} height={48} fill="rgba(0,212,255,0.08)" stroke={CYAN} />
        <text x={420} y={y - 45} fill={CYAN} fontSize={11} textAnchor="middle" style={SANS}>CTOT</text>
        <text x={420} y={y - 26} fill="#fff" fontSize={15} textAnchor="middle" style={MONO}>15:05</text>
        <line x1={420} y1={y - 16} x2={420} y2={y + 8} stroke={CYAN} strokeWidth={1.5} />
        <circle cx={420} cy={y} r={4} fill={CYAN} />
      </g>
    </g>
  );
}

/** an aerodrome temperature and the fix altitudes beside their corrected values */
function TempScene() {
  const rows = ["IF", "FAF", "MDA"];
  return (
    <g>
      <text x={40} y={40} fill={DIM} fontSize={13} style={SANS}>Aerodrome</text>
      <text x={40} y={78} fill="#fff" fontSize={34} letterSpacing={-1} style={SANS}>−25°C</text>
      <rect x={300} y={30} width={140} height={52} fill={FACE} stroke={EDGE} />
      <text x={314} y={50} fill={DIM} fontSize={11} style={SANS}>Elevation</text>
      <rect x={314} y={62} width={70} height={4} fill={BAR} />
      {rows.map((r, i) => {
        const yy = 112 + i * 40;
        const on = i === 1;
        return (
          <g key={r}>
            <rect x={40} y={yy} width={400} height={32} fill={on ? "rgba(255,255,255,0.06)" : FACE} stroke={on ? "rgba(255,255,255,0.35)" : EDGE} />
            <text x={54} y={yy + 21} fill={TX} fontSize={13} style={MONO}>{r}</text>
            <rect x={120} y={yy + 14} width={[64, 52, 40][i]} height={4} fill={BAR} />
            <text x={246} y={yy + 21} fill={DIM} fontSize={13} style={SANS}>→</text>
            <rect className={on ? "tool-glow" : undefined} x={290} y={yy + 14} width={[76, 64, 50][i]} height={4} fill={on ? CYAN : "rgba(255,255,255,0.4)"} />
          </g>
        );
      })}
    </g>
  );
}

/** flight times added in hours and minutes, the total in both forms */
function TimeScene() {
  const rows = ["02:45", "03:10", "01:55"];
  return (
    <g>
      {rows.map((r, i) => (
        <g key={r}>
          <text x={150} y={48 + i * 32} fill={DIM} fontSize={16} style={MONO}>{i ? "+" : ""}</text>
          <text x={330} y={48 + i * 32} fill={TX} fontSize={18} textAnchor="end" style={MONO}>{r}</text>
        </g>
      ))}
      <line x1={150} y1={132} x2={330} y2={132} stroke="rgba(255,255,255,0.4)" />
      <text x={330} y={176} fill="#fff" fontSize={34} letterSpacing={-1} textAnchor="end" style={MONO}>07:50</text>
      <g className="tool-glow">
        <text x={330} y={206} fill={CYAN} fontSize={15} textAnchor="end" style={MONO}>7.83 h</text>
      </g>
    </g>
  );
}

/** a few rows of the meters to feet table, one picked out */
function MetricScene() {
  const rows = [
    ["300", "984"],
    ["600", "1,969"],
    ["900", "2,953"],
    ["1,200", "3,937"],
  ];
  return (
    <g>
      <rect x={60} y={14} width={360} height={36} fill={FACE} stroke={EDGE} />
      <circle cx={80} cy={32} r={6} fill="none" stroke={DIM} />
      <line x1={84.5} y1={36.5} x2={89} y2={41} stroke={DIM} />
      <text x={100} y={37} fill={TX} fontSize={14} style={MONO}>600</text>
      <text x={110} y={78} fill={DIM} fontSize={12} style={SANS}>Meters</text>
      <text x={370} y={78} fill={DIM} fontSize={12} textAnchor="end" style={SANS}>Feet</text>
      {rows.map(([m, ft], i) => {
        const yy = 90 + i * 34;
        const on = i === 1;
        return (
          <g key={m} className={on ? "tool-glow" : undefined}>
            {on && <rect x={60} y={yy} width={360} height={30} fill="rgba(0,212,255,0.08)" />}
            {on && <rect x={60} y={yy} width={2} height={30} fill={CYAN} />}
            <text x={110} y={yy + 20} fill={on ? "#fff" : TX} fontSize={14} style={MONO}>{m}</text>
            <text x={370} y={yy + 20} fill={on ? CYAN : TX} fontSize={14} textAnchor="end" style={MONO}>{ft}</text>
          </g>
        );
      })}
    </g>
  );
}
