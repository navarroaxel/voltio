"use client";

import { LineChart, type Series } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import { evalTime, inverseLaplace } from "@/lib/laplace";
import { r2 } from "@/lib/svg";
import {
  Cap,
  ISource,
  Ind,
  Res,
  T,
  VSource,
  Wire,
} from "@/components/diagrams/TransientCircuits";

/** Terminals "+" / "−" of a two-terminal cell. */
function Terminals() {
  return (
    <>
      <circle cx="12" cy="20" r="2.5" fill="none" stroke="var(--foreground)" />
      <circle cx="12" cy="85" r="2.5" fill="none" stroke="var(--foreground)" />
      <T x={4} y={16} anchor="end">
        +
      </T>
      <T x={4} y={92} anchor="end">
        −
      </T>
    </>
  );
}

/** One cell: a series model (impedance + voltage source) or a parallel one (admittance ‖ current source). */
function Cell({
  kind,
  z,
  src,
  element,
  srcRot = 90,
}: {
  kind: "single" | "series" | "parallel";
  z: string;
  src?: string;
  element: "R" | "L" | "C";
  /** 90: voltage source + on top / current source pointing down; 270: the opposite */
  srcRot?: 90 | 270;
}) {
  const El = element === "R" ? Res : element === "L" ? Ind : Cap;
  if (kind === "single" || kind === "series") {
    return (
      <g>
        <Terminals />
        <Wire d="M14 20 H35 M75 20 H125" />
        <El x={55} y={20} />
        {kind === "single" ? (
          <Wire d="M125 20 V85 H14" />
        ) : (
          <>
            <Wire d="M125 20 V28 M125 68 V85 H14" />
            <VSource x={125} y={48} rot={srcRot} />
          </>
        )}
        <T x={55} y={9}>
          {z}
        </T>
        {kind === "series" && src && (
          <T x={142} y={52} anchor="start">
            {src}
          </T>
        )}
        <path
          stroke="var(--accent)"
          strokeWidth="1.5"
          fill="none"
          d="M26 12 H42 M38 8.5 L42 12 L38 15.5"
        />
        <T x={34} y={5} anchor="middle" muted>
          I
        </T>
      </g>
    );
  }
  return (
    <g>
      <Terminals />
      <Wire d="M14 20 H120 M14 85 H120 M55 20 V28 M55 68 V85 M105 20 V28 M105 68 V85" />
      <El x={55} y={48} rot={90} />
      <ISource x={105} y={48} rot={srcRot} />
      <T x={67} y={52} anchor="start">
        {z}
      </T>
      {src && (
        <T x={117} y={52} anchor="start">
          {src}
        </T>
      )}
      <path
        stroke="var(--accent)"
        strokeWidth="1.5"
        fill="none"
        d="M26 12 H42 M38 8.5 L42 12 L38 15.5"
      />
      <T x={34} y={5} anchor="middle" muted>
        I
      </T>
    </g>
  );
}

/** Table of the s-domain models of R, L and C, series and parallel forms. */
export function ElementModelsFigure() {
  const rows = [
    {
      name: "R",
      time: "v = R·i",
      series: { z: "R" },
      parallel: { z: "1/R" },
      eqs: ["V(s) = R·I(s)", "V(s) = R·I(s)"],
      srcRot: [90, 90] as const,
      el: "R" as const,
    },
    {
      name: "L",
      time: "v = L·di/dt",
      series: { z: "sL", src: "L·i(0)" },
      parallel: { z: "sL", src: "i(0)/s" },
      srcRot: [270, 90] as const,
      eqs: ["V = sL·I − L·i(0)", "I = V/(sL) + i(0)/s"],
      el: "L" as const,
    },
    {
      name: "C",
      time: "i = C·dv/dt",
      series: { z: "1/(sC)", src: "v(0)/s" },
      parallel: { z: "sC", src: "C·v(0)" },
      srcRot: [90, 270] as const,
      eqs: ["V = I/(sC) + v(0)/s", "I = sC·V − C·v(0)"],
      el: "C" as const,
    },
  ];
  const colW = 230;
  const rowH = 140;
  return (
    <figure>
      <svg
        viewBox={`0 0 ${colW * 2 + 40} ${rowH * 3}`}
        className="w-full"
        role="img"
        aria-label="Modelos de R, L y C en el dominio s, en forma serie y paralelo"
      >
        <T x={30 + 70} y={14} muted>
          equivalente serie
        </T>
        <T x={30 + colW + 70} y={14} muted>
          equivalente paralelo
        </T>
        {rows.map((r, i) => (
          <g key={r.name} transform={`translate(0 ${i * rowH + 12})`}>
            <text x="2" y="52" fontSize="20" fill="var(--accent)">
              {r.name}
            </text>
            <g transform="translate(30 0)">
              <Cell
                kind={r.name === "R" ? "single" : "series"}
                element={r.el}
                z={r.series.z}
                src={"src" in r.series ? r.series.src : undefined}
                srcRot={r.srcRot[0]}
              />
              <T x={70} y={112}>
                {r.eqs[0]}
              </T>
            </g>
            <g transform={`translate(${30 + colW} 0)`}>
              <Cell
                kind={r.name === "R" ? "single" : "parallel"}
                element={r.el}
                z={r.parallel.z}
                src={"src" in r.parallel ? r.parallel.src : undefined}
                srcRot={r.srcRot[1]}
              />
              <T x={70} y={112}>
                {r.eqs[1]}
              </T>
            </g>
          </g>
        ))}
      </svg>
      <figcaption className="text-xs text-muted">
        Con I(s) entrando por el borne +. Fuente serie del inductor: polaridad
        contraria a la tensión del borne (aporta −L·i(0)); fuente serie del
        capacitor: + del lado del borne +. En paralelo, la fuente de i(0)/s va
        en el mismo sentido que I y la de C·v(0) en sentido contrario.
      </figcaption>
    </figure>
  );
}

/** Plot of f(t) = L⁻¹{N/D} computed with the engine. */
export function InverseFigure({
  num,
  den,
  tMax,
  yLabel = "f(t)",
  label = "f(t)",
}: {
  num: number[];
  den: number[];
  tMax: number;
  yLabel?: string;
  label?: string;
}) {
  const inv = inverseLaplace(num, den);
  const n = 300;
  const pts: Array<[number, number]> = Array.from({ length: n + 1 }, (_, k) => {
    const t = (tMax * k) / n;
    return [t, evalTime(inv, t)];
  });
  const ys = pts.map((p) => p[1]).filter(Number.isFinite);
  let lo = Math.min(0, ...ys);
  let hi = Math.max(0, ...ys);
  if (hi - lo < 1e-12) hi = lo + 1;
  const pad = (hi - lo) * 0.08;
  lo = lo < 0 ? lo - pad : 0;
  hi += pad;
  const series: Series[] = [{ label, color: "var(--accent)", pts }];
  return (
    <LineChart
      series={series}
      xDomain={[0, tMax]}
      yDomain={[lo, hi]}
      xLabel="t"
      yLabel={yLabel}
      xFmt={(v) => fmt(v, tMax < 0.1 ? 3 : tMax < 1 ? 2 : 1)}
      yFmt={(v) =>
        fmt(v, Math.abs(hi - lo) < 0.1 ? 3 : Math.abs(hi - lo) < 5 ? 2 : 1)
      }
      xTicks={5}
      yTicks={4}
    />
  );
}

/** Small gallery: the time response of each kind of pole. */
export function PoleModesFigure() {
  const cells: Array<{
    title: string;
    den: number[];
    tMax: number;
    sub: string;
  }> = [
    { title: "Real negativo", den: [1, 1], tMax: 5, sub: "p = −1" },
    { title: "Real positivo", den: [1, -0.5], tMax: 5, sub: "p = +0,5" },
    { title: "En el origen", den: [1, 0], tMax: 5, sub: "p = 0" },
    { title: "Imaginario puro", den: [1, 0, 4], tMax: 10, sub: "p = ±j2" },
    {
      title: "Complejo, parte real < 0",
      den: [1, 1, 4],
      tMax: 10,
      sub: "p = −0,5 ± j1,94",
    },
    {
      title: "Complejo, parte real > 0",
      den: [1, -0.4, 4],
      tMax: 10,
      sub: "p = +0,2 ± j1,99",
    },
  ];
  const w = 150;
  const h = 80;
  return (
    <figure>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cells.map((c) => {
          const inv = inverseLaplace([1], c.den);
          const n = 120;
          const raw = Array.from({ length: n + 1 }, (_, k) => {
            const t = (c.tMax * k) / n;
            return evalTime(inv, t);
          });
          const m = Math.max(...raw.map((v) => Math.abs(v)), 1e-9);
          const pts = raw
            .map(
              (v, k) =>
                `${r2((k / n) * w)},${r2(h / 2 - (v / m) * (h / 2 - 6))}`,
            )
            .join(" ");
          return (
            <div key={c.title} className="rounded-lg border border-border p-2">
              <svg
                viewBox={`0 0 ${w} ${h}`}
                className="w-full"
                role="img"
                aria-label={c.title}
              >
                <line
                  x1="0"
                  x2={w}
                  y1={h / 2}
                  y2={h / 2}
                  stroke="var(--border)"
                />
                <polyline
                  points={pts}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                />
              </svg>
              <p className="text-center text-xs">{c.title}</p>
              <p className="text-center text-xs text-muted">{c.sub}</p>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-1 text-xs text-muted">
        Cada polo de F(s) aporta un modo a f(t). Ejemplos con denominadores
        (s+1), (s−0,5), s, s²+4, s²+s+4 y s²−0,4s+4 (escala vertical normalizada
        en cada recuadro).
      </figcaption>
    </figure>
  );
}
