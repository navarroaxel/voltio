import { r2 } from "@/lib/svg";

export interface BodeCurve {
  label: string;
  /** CSS color (token) */
  color: string;
  /** [log10(ω), y] points; non-finite points are skipped */
  pts: Array<[number, number]>;
  dash?: string;
  width?: number;
}

export interface BodeMark {
  /** log10(ω) */
  x: number;
  y: number;
  label: string;
  /** label position relative to the dot */
  anchor?: "start" | "middle" | "end";
  dy?: number;
  /** draw only the text (default: dot + text) */
  noDot?: boolean;
}

const W = 520;
const M = { l: 52, r: 14, t: 10, b: 34 };

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) =>
  (n < 0 ? "⁻" : "") +
  String(Math.abs(n))
    .split("")
    .map((d) => SUP[Number(d)])
    .join("");

/** Log-spaced sample of `n` points of log10(ω) between 10^a and 10^b. */
export const logGrid = (a: number, b: number, n = 240): number[] =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/**
 * Semi-log plot: x axis is log10(ω) with one grid line per decade, y is linear
 * (dB or degrees). Static SVG, no function props, so server pages can render it.
 */
export function BodePlot({
  curves,
  xRange,
  yDomain,
  yStep,
  yLabel,
  xLabel = "ω (rad/s)",
  height = 220,
  marks = [],
  vlines = [],
}: {
  curves: BodeCurve[];
  /** decades shown: [a, b] means 10^a … 10^b */
  xRange: [number, number];
  yDomain: [number, number];
  yStep: number;
  yLabel: string;
  xLabel?: string;
  height?: number;
  marks?: BodeMark[];
  /** dotted vertical guides at log10(ω) */
  vlines?: number[];
}) {
  const H = height;
  const sx = (x: number) =>
    r2(M.l + ((x - xRange[0]) / (xRange[1] - xRange[0])) * (W - M.l - M.r));
  const sy = (y: number) =>
    r2(
      H -
        M.b -
        ((Math.min(yDomain[1], Math.max(yDomain[0], y)) - yDomain[0]) /
          (yDomain[1] - yDomain[0])) *
          (H - M.t - M.b),
    );
  const decades: number[] = [];
  for (let d = Math.ceil(xRange[0]); d <= Math.floor(xRange[1]); d++)
    decades.push(d);
  const yTicks: number[] = [];
  for (
    let v = Math.ceil(yDomain[0] / yStep) * yStep;
    v <= yDomain[1] + 1e-9;
    v += yStep
  )
    yTicks.push(Math.round(v * 1000) / 1000);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={`${yLabel} en función de ${xLabel}`}
    >
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line
            x1={M.l}
            x2={W - M.r}
            y1={sy(v)}
            y2={sy(v)}
            stroke="var(--border)"
          />
          <text
            x={M.l - 6}
            y={sy(v) + 4}
            textAnchor="end"
            fontSize="11"
            fill="var(--muted)"
          >
            {String(v).replace("-", "−")}
          </text>
        </g>
      ))}
      {decades.map((d) => (
        <g key={`x${d}`}>
          <line
            x1={sx(d)}
            x2={sx(d)}
            y1={M.t}
            y2={H - M.b}
            stroke="var(--border)"
          />
          <text
            x={sx(d)}
            y={H - M.b + 15}
            textAnchor="middle"
            fontSize="11"
            fill="var(--muted)"
          >
            {`10${sup(d)}`}
          </text>
        </g>
      ))}
      {yDomain[0] < 0 && yDomain[1] > 0 && (
        <line
          x1={M.l}
          x2={W - M.r}
          y1={sy(0)}
          y2={sy(0)}
          stroke="var(--muted)"
        />
      )}
      {vlines.map((x, i) => (
        <line
          key={`v${i}`}
          x1={sx(x)}
          x2={sx(x)}
          y1={M.t}
          y2={H - M.b}
          stroke="var(--muted)"
          strokeDasharray="2 4"
        />
      ))}
      <text
        x={(M.l + W - M.r) / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
      >
        {xLabel}
      </text>
      <text
        transform={`translate(12 ${(M.t + H - M.b) / 2}) rotate(-90)`}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
      >
        {yLabel}
      </text>
      {curves.map((s) => (
        <polyline
          key={s.label}
          fill="none"
          stroke={s.color}
          strokeWidth={s.width ?? 2}
          strokeDasharray={s.dash}
          points={s.pts
            .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
            .map(([x, y]) => `${sx(x)},${sy(y)}`)
            .join(" ")}
        />
      ))}
      {marks
        .filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y))
        .map((m, i) => (
          <g key={`m${i}`}>
            {!m.noDot && (
              <circle
                cx={sx(m.x)}
                cy={sy(m.y)}
                r="3.5"
                fill="var(--foreground)"
              />
            )}
            <text
              x={
                sx(m.x) +
                (m.anchor === "end" ? -6 : m.anchor === "start" ? 6 : 0)
              }
              y={sy(m.y) + (m.dy ?? -8)}
              textAnchor={m.anchor ?? "middle"}
              fontSize="11"
              fill="var(--foreground)"
            >
              {m.label}
            </text>
          </g>
        ))}
    </svg>
  );
}

/** Legend under a figure, same look as `LineChart`'s. */
export function CurveLegend({ curves }: { curves: BodeCurve[] }) {
  return (
    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {curves.map((s) => (
        <span key={s.label} className="flex items-center gap-1.5">
          <svg width="18" height="6" aria-hidden>
            <line
              x1="0"
              x2="18"
              y1="3"
              y2="3"
              stroke={s.color}
              strokeWidth="2"
              strokeDasharray={s.dash}
            />
          </svg>
          {s.label}
        </span>
      ))}
    </div>
  );
}
