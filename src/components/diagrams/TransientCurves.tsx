"use client";

import { Rich } from "@/components/Tex";
import { LineChart, type Series } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import { r2 } from "@/lib/svg";
import { homogeneous2, rlSine, secondOrderExp } from "@/lib/transient";

const sample = (
  f: (x: number) => number,
  a: number,
  b: number,
  n = 240,
): Array<[number, number]> =>
  Array.from({ length: n + 1 }, (_, k) => {
    const x = a + ((b - a) * k) / n;
    return [x, f(x)];
  });

/** Normalized discharge x/x₀ = e^{−t/τ} with the tangent at t = 0 and the marks at 1τ…5τ. */
export function TauFigure() {
  const series: Series[] = [
    {
      label: "x(t)/x₀ = e^(−t/τ)",
      color: "var(--accent)",
      pts: sample((t) => Math.exp(-t), 0, 5.5),
    },
    {
      label: "tangente en t = 0",
      color: "var(--accent-2)",
      dash: "5 4",
      pts: [
        [0, 1],
        [1, 0],
      ],
    },
  ];
  const marks = [1, 2, 3, 4, 5].map((n) => ({
    x: n,
    y: Math.exp(-n),
    label: `${fmt(Math.exp(-n) * 100, n < 3 ? 1 : 2)} %`,
  }));
  return (
    <LineChart
      series={series}
      marks={marks}
      xDomain={[0, 5.5]}
      yDomain={[0, 1]}
      xLabel="t / τ"
      yLabel="x / x₀"
      xFmt={(v) => fmt(v, 0)}
      yFmt={(v) => fmt(v, 1)}
      xTicks={5}
    />
  );
}

/** Step response of the series RLC in normalized units (L = 1, C = 1) for three damping factors. */
export function DampingFigure() {
  const cases: Array<{
    R: number;
    label: string;
    color: string;
    dash?: string;
  }> = [
    { R: 4, label: "δ = 2: sobreamortiguado", color: "var(--accent)" },
    { R: 2, label: "δ = 1: crítico", color: "var(--accent-3)" },
    { R: 0.5, label: "δ = 0,25: subamortiguado", color: "var(--accent-2)" },
  ];
  const series: Series[] = cases.map((c) => {
    // step from rest: u_C = 1 + y, y(0) = −1, y'(0) = 0
    const h = homogeneous2(c.R, 1, -1, 0);
    return {
      label: c.label,
      color: c.color,
      pts: sample((t) => 1 + h.y(t), 0, 14),
    };
  });
  return (
    <LineChart
      series={series}
      xDomain={[0, 14]}
      yDomain={[0, 1.6]}
      xLabel="ω₀·t"
      yLabel="u_C / V_s"
      xFmt={(v) => fmt(v, 0)}
      yFmt={(v) => fmt(v, 1)}
      xTicks={7}
      yTicks={4}
    />
  );
}

/** Poles in the s plane for the three damping cases (ω₀ = 1). */
export function PolesFigure() {
  const W = 360;
  const H = 220;
  const cx = 230;
  const cy = 110;
  const k = 46;
  const sx = (x: number) => r2(cx + x * k);
  const sy = (y: number) => r2(cy - y * k);
  const s3 = Math.sqrt(3);
  const w = Math.sqrt(1 - 0.0625);
  const poles: Array<{
    x: number;
    y: number;
    color: string;
    double?: boolean;
  }> = [
    { x: -2 + s3, y: 0, color: "var(--accent)" },
    { x: -2 - s3, y: 0, color: "var(--accent)" },
    { x: -1, y: 0, color: "var(--accent-3)" },
    { x: -0.25, y: w, color: "var(--accent-2)" },
    { x: -0.25, y: -w, color: "var(--accent-2)" },
  ];
  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-md"
        role="img"
        aria-label="Polos en el plano s según el amortiguamiento"
      >
        <line x1="10" x2={W - 10} y1={cy} y2={cy} stroke="var(--muted)" />
        <line x1={cx} x2={cx} y1="8" y2={H - 8} stroke="var(--muted)" />
        <circle
          cx={cx}
          cy={cy}
          r={k}
          fill="none"
          stroke="var(--border)"
          strokeDasharray="4 4"
        />
        <text
          x={W - 12}
          y={cy - 6}
          textAnchor="end"
          fontSize="11"
          fill="var(--muted)"
        >
          σ
        </text>
        <text x={cx + 6} y="18" fontSize="11" fill="var(--muted)">
          jω
        </text>
        <text x={sx(1) + 2} y={cy + 14} fontSize="10" fill="var(--muted)">
          ω₀
        </text>
        {poles.map((p, i) => (
          <g key={i}>
            <line
              x1={sx(p.x) - 5}
              x2={sx(p.x) + 5}
              y1={sy(p.y) - 5}
              y2={sy(p.y) + 5}
              stroke={p.color}
              strokeWidth="2"
            />
            <line
              x1={sx(p.x) - 5}
              x2={sx(p.x) + 5}
              y1={sy(p.y) + 5}
              y2={sy(p.y) - 5}
              stroke={p.color}
              strokeWidth="2"
            />
          </g>
        ))}
        <text
          x={sx(-3.73)}
          y={cy + 22}
          textAnchor="middle"
          fontSize="10"
          fill="var(--accent)"
        >
          −3,73
        </text>
        <text
          x={sx(-0.27) - 4}
          y={cy + 22}
          textAnchor="middle"
          fontSize="10"
          fill="var(--accent)"
        >
          −0,27
        </text>
        <text
          x={sx(-1)}
          y={cy - 8}
          textAnchor="middle"
          fontSize="10"
          fill="var(--accent-3)"
        >
          doble
        </text>
        <text
          x={sx(-0.25) - 8}
          y={sy(w) - 8}
          textAnchor="end"
          fontSize="10"
          fill="var(--accent-2)"
        >
          −0,25 + j0,97
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        <Rich
          text={String.raw`Polos de $s^2+2\alpha s+\omega_0^2$ con $\omega_0=1$: separados sobre el eje real (sobreamortiguado, azul), juntos en $-1$ (crítico, verde) y complejos conjugados con parte real $-\alpha$ (subamortiguado, rojo). Cuando $\alpha$ crece los polos complejos se mueven sobre la circunferencia de radio $\omega_0$.`}
        />
      </figcaption>
    </figure>
  );
}

/** The two-storage circuit of the course: forced, natural and complete response of v(t). */
export function SlideExampleFigure() {
  const sol = secondOrderExp({ a1: 7, a0: 10, k: 18, s: -3, y0: 6, dy0: -4 });
  const forced = (t: number) => sol.forcedGain * Math.exp(-3 * t);
  const series: Series[] = [
    {
      label: "completa v(t)",
      color: "var(--accent)",
      pts: sample(sol.y, 0, 2.5),
    },
    {
      label: "forzada −9e^(−3t)",
      color: "var(--accent-3)",
      dash: "5 4",
      pts: sample(forced, 0, 2.5),
    },
    {
      label: "natural",
      color: "var(--accent-2)",
      dash: "2 3",
      pts: sample((t) => sol.y(t) - forced(t), 0, 2.5),
    },
  ];
  return (
    <LineChart
      series={series}
      xDomain={[0, 2.5]}
      yDomain={[-10, 16]}
      xLabel="t (s)"
      yLabel="v (V)"
      xFmt={(v) => fmt(v, 1)}
      yFmt={(v) => fmt(v, 0)}
      xTicks={5}
      yTicks={4}
    />
  );
}

/** Series RL on a sinusoid: the transient depends on the switching angle. */
export function SwitchingAngleFigure() {
  const R = 10;
  const L = 0.05;
  const omega = 1000;
  const phi = Math.atan2(omega * L, R);
  const T = 0.03;
  const mk = (theta: number) => rlSine({ R, L, Vm: 100, omega, theta }).i;
  const series: Series[] = [
    {
      label: "θ = φ: sin transitorio",
      color: "var(--accent-3)",
      pts: sample((t) => mk(phi)(t * 1e-3), 0, T * 1000, 400),
    },
    {
      label: "θ = φ − 90°: transitorio máximo",
      color: "var(--accent-2)",
      pts: sample((t) => mk(phi - Math.PI / 2)(t * 1e-3), 0, T * 1000, 400),
    },
  ];
  return (
    <LineChart
      series={series}
      xDomain={[0, T * 1000]}
      yDomain={[-3.5, 3.5]}
      xLabel="t (ms)"
      yLabel="i (A)"
      xFmt={(v) => fmt(v, 0)}
      yFmt={(v) => fmt(v, 1)}
      xTicks={6}
      yTicks={7}
    />
  );
}
