import { abs, arg } from "@/lib/complex";
import {
  asymMagDb,
  asymPhaseDeg,
  asymptoteSegments,
  bodeMagDb,
  bodePhaseDeg,
  complexPole,
  corners,
  gain,
  gainDb,
  origin,
  realPole,
  realZero,
  resonance,
  type Factor,
} from "@/lib/bode";
import { freqResponse, rat } from "@/lib/block-algebra";
import { fmt } from "@/lib/format";
import {
  BodePlot,
  CurveLegend,
  logGrid,
  type BodeCurve,
  type BodeMark,
} from "./BodePlot";

const C = {
  real: "var(--accent)",
  asym: "var(--accent-2)",
  third: "var(--accent-3)",
  fourth: "var(--accent-4)",
  fg: "var(--foreground)",
  muted: "var(--muted)",
};

const slopeLabel = (s: number) =>
  `${s > 0 ? "+" : s < 0 ? "−" : ""}${Math.abs(s)} dB/déc`;

interface FactorsFigureProps {
  factors: Factor[];
  /** decades shown: 10^a … 10^b */
  xRange: [number, number];
  magDomain: [number, number];
  magStep: number;
  phaseDomain?: [number, number];
  phaseStep?: number;
  xLabel?: string;
  caption: string;
  marks?: BodeMark[];
  phaseMarks?: BodeMark[];
  /** also write the slope of each asymptote segment above the plot */
  slopes?: boolean;
  height?: number;
}

/** Exact curve + straight-line approximation of a product of factors: magnitude and phase. */
function FactorsFigure({
  factors,
  xRange,
  magDomain,
  magStep,
  phaseDomain = [-180, 180],
  phaseStep = 45,
  xLabel,
  caption,
  marks = [],
  phaseMarks = [],
  slopes = false,
  height = 200,
}: FactorsFigureProps) {
  const xs = logGrid(xRange[0], xRange[1], 280);
  const mag: BodeCurve[] = [
    {
      label: "Asintótico",
      color: C.asym,
      dash: "6 4",
      pts: xs.map((x) => [x, asymMagDb(factors, 10 ** x)]),
    },
    {
      label: "Real",
      color: C.real,
      pts: xs.map((x) => [x, bodeMagDb(factors, 10 ** x)]),
    },
  ];
  const ph: BodeCurve[] = [
    {
      label: "Asintótico",
      color: C.asym,
      dash: "6 4",
      pts: xs.map((x) => [x, asymPhaseDeg(factors, 10 ** x)]),
    },
    {
      label: "Real",
      color: C.real,
      pts: xs.map((x) => [x, bodePhaseDeg(factors, 10 ** x)]),
    },
  ];
  const vl = corners(factors).map((k) => Math.log10(k.w));
  const slopeMarks: BodeMark[] = slopes
    ? asymptoteSegments(factors).map((s) => {
        const lo = s.from > 0 ? Math.log10(s.from) : xRange[0];
        const hi = Number.isFinite(s.to) ? Math.log10(s.to) : xRange[1];
        const x = (Math.max(lo, xRange[0]) + Math.min(hi, xRange[1])) / 2;
        return {
          x,
          y: asymMagDb(factors, 10 ** x) + (magDomain[1] - magDomain[0]) * 0.09,
          label: slopeLabel(s.slope),
          noDot: true,
        };
      })
    : [];
  return (
    <figure className="space-y-2">
      <BodePlot
        curves={mag}
        xRange={xRange}
        yDomain={magDomain}
        yStep={magStep}
        yLabel="Módulo (dB)"
        xLabel={xLabel}
        vlines={vl}
        marks={[...marks, ...slopeMarks]}
        height={height}
      />
      <BodePlot
        curves={ph}
        xRange={xRange}
        yDomain={phaseDomain}
        yStep={phaseStep}
        yLabel="Fase (°)"
        xLabel={xLabel}
        vlines={vl}
        marks={phaseMarks}
        height={height}
      />
      <CurveLegend curves={mag} />
      <figcaption className="text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}

// ── elementary factors ──────────────────────────────────────────────────────

/** Real pole in normalised frequency: 3 dB and 45° at the corner. */
export function BodeFirstOrderFigure() {
  const f = [realPole(1)];
  return (
    <FactorsFigure
      factors={f}
      xRange={[-2, 2]}
      magDomain={[-40, 10]}
      magStep={10}
      phaseDomain={[-90, 0]}
      phaseStep={15}
      xLabel="ω/ωc (el polo en ω = ωc)"
      marks={[
        {
          x: 0,
          y: bodeMagDb(f, 1),
          label: "−3 dB en ω = ωc",
          anchor: "start",
          dy: -8,
        },
      ]}
      phaseMarks={[
        { x: 0, y: -45, label: "−45° en ω = ωc", anchor: "start", dy: -8 },
      ]}
      caption="Polo real 1/(1 + s/ωc). Línea punteada: aproximación asintótica (0 dB hasta ωc, después −20 dB/década; la fase vale 0° hasta ωc/10, baja 45° por década y se queda en −90° desde 10 ωc). Línea llena: curva exacta, 3 dB por debajo de la asíntota en la esquina."
    />
  );
}

/** Pair of complex poles for several damping factors. */
export function BodeSecondOrderFigure() {
  const deltas = [0.1, 0.2, 0.3, 0.5, 0.707, 1];
  const colors = [C.asym, C.fourth, C.third, C.real, C.fg, C.muted];
  const xs = logGrid(-1, 1, 260);
  const mag: BodeCurve[] = deltas.map((d, i) => ({
    label: `δ = ${fmt(d, d === 0.707 ? 3 : 1)}`,
    color: colors[i],
    pts: xs.map((x) => [x, bodeMagDb([complexPole(1, d)], 10 ** x)]),
  }));
  const ph: BodeCurve[] = deltas.map((d, i) => ({
    label: mag[i].label,
    color: colors[i],
    pts: xs.map((x) => [x, bodePhaseDeg([complexPole(1, d)], 10 ** x)]),
  }));
  const asym: BodeCurve = {
    label: "Asíntotas (valen para cualquier δ)",
    color: C.muted,
    dash: "6 4",
    pts: xs.map((x) => [x, asymMagDb([complexPole(1, 0.5)], 10 ** x)]),
  };
  return (
    <figure className="space-y-2">
      <BodePlot
        curves={[asym, ...mag]}
        xRange={[-1, 1]}
        yDomain={[-40, 20]}
        yStep={10}
        yLabel="Módulo (dB)"
        xLabel="ω/ωn"
        vlines={[0]}
      />
      <BodePlot
        curves={ph}
        xRange={[-1, 1]}
        yDomain={[-180, 0]}
        yStep={45}
        yLabel="Fase (°)"
        xLabel="ω/ωn"
        vlines={[0]}
      />
      <CurveLegend curves={[asym, ...mag]} />
      <figcaption className="text-xs text-muted">
        Factor 1/(1 + 2δ s/ωn + s²/ωn²) con ωn = 1. Cuanto menor es δ, más alto
        el pico y más brusca la caída de fase alrededor de ωn. Con δ = 1 (polo
        doble real) la curva queda 6 dB abajo de la asíntota.
      </figcaption>
    </figure>
  );
}

/** Zero of minimum phase vs non-minimum phase vs all-pass. */
export function BodeNonMinimumFigure() {
  const xs = logGrid(-2, 2, 240);
  const zMin = [realZero(1, true)];
  const zNon = [realZero(1, false)];
  const ap = [realZero(1, false), realPole(1, true)];
  const mag: BodeCurve[] = [
    {
      label: "Cero 1 + s (y también 1 − s)",
      color: C.real,
      pts: xs.map((x) => [x, bodeMagDb(zMin, 10 ** x)]),
    },
    {
      label: "Pasa-todo (1 − s)/(1 + s)",
      color: C.third,
      pts: xs.map((x) => [x, bodeMagDb(ap, 10 ** x)]),
    },
  ];
  const ph: BodeCurve[] = [
    {
      label: "Cero de fase mínima 1 + s",
      color: C.real,
      pts: xs.map((x) => [x, bodePhaseDeg(zMin, 10 ** x)]),
    },
    {
      label: "Cero de fase no mínima 1 − s",
      color: C.asym,
      pts: xs.map((x) => [x, bodePhaseDeg(zNon, 10 ** x)]),
    },
    {
      label: "Pasa-todo (1 − s)/(1 + s)",
      color: C.third,
      pts: xs.map((x) => [x, bodePhaseDeg(ap, 10 ** x)]),
    },
  ];
  return (
    <figure className="space-y-2">
      <BodePlot
        curves={mag}
        xRange={[-2, 2]}
        yDomain={[-10, 40]}
        yStep={10}
        yLabel="Módulo (dB)"
        xLabel="ω/ωc"
        vlines={[0]}
      />
      <BodePlot
        curves={ph}
        xRange={[-2, 2]}
        yDomain={[-180, 90]}
        yStep={45}
        yLabel="Fase (°)"
        xLabel="ω/ωc"
        vlines={[0]}
      />
      <CurveLegend curves={ph} />
      <figcaption className="text-xs text-muted">
        1 + s y 1 − s tienen el mismo módulo; la fase de 1 − s es la opuesta. El
        pasa-todo (un cero en +1 y un polo en −1) deja el módulo en 0 dB y gira
        la fase hasta −180°.
      </figcaption>
    </figure>
  );
}

// ── worked examples ─────────────────────────────────────────────────────────

/** Exam G(s) = 40(s+10)/((s+20)(s+30)). */
export function BodeExamFigure() {
  const f = [gain(2 / 3), realZero(10), realPole(20), realPole(30)];
  return (
    <FactorsFigure
      factors={f}
      xRange={[0, 3]}
      magDomain={[-40, 10]}
      magStep={10}
      phaseDomain={[-90, 90]}
      phaseStep={30}
      xLabel="ω (rad/s)"
      slopes
      caption="G(s) = (2/3)(1 + s/10) / [(1 + s/20)(1 + s/30)]. Las esquinas están en 10, 20 y 30 rad/s; a baja frecuencia el módulo vale 20·log(2/3) = −3,52 dB. Es un ejemplo calculado con las mismas funciones del simulador."
    />
  );
}

/** Slide example G = 10(s+3)/[s(s+2)(s²+s+2)]. */
export function BodeSlideFigure() {
  const wn = Math.SQRT2;
  const delta = 0.3536;
  const f = [
    gain(7.5),
    realZero(3),
    origin(-1),
    realPole(2),
    complexPole(wn, delta),
  ];
  const r = resonance(wn, delta)!;
  return (
    <FactorsFigure
      factors={f}
      xRange={[-1, 2]}
      magDomain={[-60, 40]}
      magStep={20}
      phaseDomain={[-270, 0]}
      phaseStep={45}
      xLabel="ω (rad/s)"
      slopes
      marks={[
        {
          x: Math.log10(r.wr),
          y: bodeMagDb(f, r.wr),
          label: "pico de resonancia",
          anchor: "end",
          dy: -8,
        },
      ]}
      caption="G(s) = 10(s + 3) / [s(s + 2)(s² + s + 2)] = 7,5(1 + s/3) / [s(1 + s/2)(1 + 2δ s/ωn + s²/ωn²)], con ωn = √2 rad/s y δ = 0,3536 (ejemplo de la cátedra)."
    />
  );
}

/** Two poles at 10 Hz and 1 MHz, 100 dB of DC gain (synthesis example). */
export function BodeSynthesisFigure() {
  const w1 = 2 * Math.PI * 10;
  const w2 = 2 * Math.PI * 1e6;
  const f = [gainDb(100), realPole(w1), realPole(w2)];
  return (
    <FactorsFigure
      factors={f}
      xRange={[0, 8]}
      magDomain={[-20, 120]}
      magStep={20}
      phaseDomain={[-180, 0]}
      phaseStep={45}
      xLabel="ω (rad/s)"
      height={210}
      slopes
      caption="A(s) con A(0) = 100 dB y polos en f₁ = 10 Hz (ω₁ = 62,8 rad/s) y f₂ = 1 MHz (ω₂ = 6,28·10⁶ rad/s): 0 dB/déc, −20 dB/déc y −40 dB/déc. La asíntota de −20 dB/déc llega a 0 dB justo en ω₂."
    />
  );
}

/** Exam network: band-pass with ω0 = 1e6 rad/s and Q = 1000. */
export function BodeBandPassFigure() {
  const f = [gain(1e-9), origin(1), complexPole(1e6, 5e-4)];
  return (
    <FactorsFigure
      factors={f}
      xRange={[4, 8]}
      magDomain={[-100, 10]}
      magStep={20}
      phaseDomain={[-90, 90]}
      phaseStep={30}
      xLabel="ω (rad/s)"
      slopes
      marks={[{ x: 6, y: 0, label: "|T| = 1 en ω₀", anchor: "start", dy: 16 }]}
      caption="T(s) = (s/R₁C)/(s² + s/R₁C + 1/LC) con R₁ = 1 kΩ, L = 1 µH, C = 1 µF: pasa-banda de ω₀ = 10⁶ rad/s, Q = 1000 y δ = 5·10⁻⁴. A esta escala la curva real se pega al pico y la fase cae casi en vertical a 0° en ω₀."
    />
  );
}

// ── filters ─────────────────────────────────────────────────────────────────

/** The four ideal filter families with first/second-order RC/RLC prototypes. */
export function BodeFiltersFigure() {
  const Q = 5;
  const xs = logGrid(-2, 2, 400);
  const mk = (num: number[], den: number[], label: string, color: string) => {
    const g = rat(num, den);
    const curve: BodeCurve = {
      label,
      color,
      pts: xs.map((x) => [x, 20 * Math.log10(abs(freqResponse(g, 10 ** x)))]),
    };
    return curve;
  };
  const cut: BodeCurve = {
    label: "−3 dB",
    color: C.muted,
    dash: "4 4",
    pts: [
      [-2, -3.0103],
      [2, -3.0103],
    ],
  };
  const panels: Array<{ title: string; curve: BodeCurve }> = [
    { title: "Pasa-bajos", curve: mk([1], [1, 1], "PB", C.real) },
    { title: "Pasa-altos", curve: mk([1, 0], [1, 1], "PA", C.asym) },
    {
      title: `Pasa-banda (Q = ${Q})`,
      curve: mk([1 / Q, 0], [1, 1 / Q, 1], "BP", C.third),
    },
    {
      title: `Rechaza-banda (Q = ${Q})`,
      curve: mk([1, 0, 1], [1, 1 / Q, 1], "BR", C.fourth),
    },
  ];
  return (
    <figure>
      <div className="grid gap-3 sm:grid-cols-2">
        {panels.map((p) => (
          <div key={p.title}>
            <p className="text-center text-sm font-medium">{p.title}</p>
            <BodePlot
              curves={[cut, p.curve]}
              xRange={[-2, 2]}
              yDomain={[-40, 5]}
              yStep={10}
              yLabel="Módulo (dB)"
              xLabel="ω/ω₀"
              height={170}
              vlines={[0]}
            />
          </div>
        ))}
      </div>
      <figcaption className="mt-1 text-xs text-muted">
        Prototipos normalizados con ω₀ = 1 (ejemplo calculado). La recta de
        trazos es el nivel de −3 dB; en el rechaza-banda la curva se corta en ω₀
        porque el módulo allí es cero.
      </figcaption>
    </figure>
  );
}

// ── Nyquist and Black ───────────────────────────────────────────────────────

/** Polar (Nyquist) and Black plots of G = 1/(1 + jωτ). */
export function BodePolarFigure() {
  const us = [0.1, 0.25, 0.5, 1, 2, 4, 10];
  const grid = logGrid(-2, 2, 160);
  // Nyquist: re on x ∈ [0, 1], im on y ∈ [−0.55, 0.05]
  const NW = 240;
  const NH = 170;
  const nx = (re: number) => 30 + re * (NW - 50);
  const ny = (im: number) => 20 + (-im / 0.55) * (NH - 40) * 0.98;
  const g = (u: number) => freqResponse(rat([1], [1, 1]), u);
  const nPts = grid
    .map((x) => g(10 ** x))
    .map((z) => `${nx(z.re).toFixed(1)},${ny(z.im).toFixed(1)}`)
    .join(" ");
  // Black: x = phase [−90, 0], y = dB [−30, 3]
  const BW = 240;
  const bx = (ph: number) => 36 + ((ph + 90) / 90) * (BW - 56);
  const by = (db: number) => 20 + ((3 - db) / 33) * (NH - 40);
  const bPts = grid
    .map((x) => g(10 ** x))
    .map(
      (z) =>
        `${bx((arg(z) * 180) / Math.PI).toFixed(1)},${by(20 * Math.log10(abs(z))).toFixed(1)}`,
    )
    .join(" ");
  const lab = { fontSize: 10, fill: "var(--muted)" } as const;
  return (
    <figure>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-center text-sm font-medium">Nyquist (polar)</p>
          <svg
            viewBox={`0 0 ${NW} ${NH}`}
            className="w-full"
            role="img"
            aria-label="Diagrama polar de un sistema de primer orden"
          >
            <line
              x1={nx(0)}
              x2={nx(1.05)}
              y1={ny(0)}
              y2={ny(0)}
              stroke="var(--muted)"
            />
            <line
              x1={nx(0)}
              x2={nx(0)}
              y1={ny(0.05)}
              y2={ny(-0.55)}
              stroke="var(--muted)"
            />
            <polyline
              fill="none"
              stroke={C.real}
              strokeWidth="2"
              points={nPts}
            />
            {us.map((u) => {
              const z = g(u);
              return (
                <g key={u}>
                  <circle
                    cx={nx(z.re)}
                    cy={ny(z.im)}
                    r="2.5"
                    fill="var(--foreground)"
                  />
                  <text x={nx(z.re) + 5} y={ny(z.im) - 4} {...lab}>
                    {fmt(u, u < 1 ? 2 : 0)}
                  </text>
                </g>
              );
            })}
            <text x={nx(0)} y={ny(0) - 5} {...lab}>
              0
            </text>
            <text x={nx(1)} y={ny(0) - 5} {...lab}>
              1
            </text>
            <text x={NW - 4} y={NH - 4} textAnchor="end" {...lab}>
              Re · Im (puntos: ω/ωc)
            </text>
          </svg>
        </div>
        <div>
          <p className="text-center text-sm font-medium">Black (dB vs fase)</p>
          <svg
            viewBox={`0 0 ${BW} ${NH}`}
            className="w-full"
            role="img"
            aria-label="Diagrama de Black de un sistema de primer orden"
          >
            <line
              x1={bx(-90)}
              x2={bx(0)}
              y1={by(0)}
              y2={by(0)}
              stroke="var(--muted)"
            />
            <line
              x1={bx(-90)}
              x2={bx(-90)}
              y1={by(3)}
              y2={by(-30)}
              stroke="var(--muted)"
            />
            <polyline
              fill="none"
              stroke={C.asym}
              strokeWidth="2"
              points={bPts}
            />
            {us.map((u) => {
              const z = g(u);
              return (
                <g key={u}>
                  <circle
                    cx={bx((arg(z) * 180) / Math.PI)}
                    cy={by(20 * Math.log10(abs(z)))}
                    r="2.5"
                    fill="var(--foreground)"
                  />
                  <text
                    x={bx((arg(z) * 180) / Math.PI) + 5}
                    y={by(20 * Math.log10(abs(z))) - 4}
                    {...lab}
                  >
                    {fmt(u, u < 1 ? 2 : 0)}
                  </text>
                </g>
              );
            })}
            <text x={bx(-90)} y={NH - 4} {...lab}>
              −90°
            </text>
            <text x={bx(0)} y={NH - 4} textAnchor="end" {...lab}>
              0°
            </text>
            <text x={bx(-90) - 4} y={by(0) + 3} textAnchor="end" {...lab}>
              0
            </text>
            <text x={bx(-90) - 4} y={by(-20) + 3} textAnchor="end" {...lab}>
              −20
            </text>
          </svg>
        </div>
      </div>
      <figcaption className="mt-1 text-xs text-muted">
        G(jω) = 1/(1 + jω/ωc). A la izquierda, la semicircunferencia de centro
        (½, 0) y radio ½; a la derecha, el mismo sistema con la fase en el eje
        horizontal y los dB en el vertical. Ejemplo calculado.
      </figcaption>
    </figure>
  );
}
