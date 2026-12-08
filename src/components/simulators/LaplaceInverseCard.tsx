"use client";

import { useId, useMemo, useState } from "react";
import { LineChart } from "@/components/LineChart";
import { Rich, Tex } from "@/components/Tex";
import { Card, Pill, Stat } from "@/components/ui";
import { fmt } from "@/lib/format";
import { abs, type Complex } from "@/lib/complex";
import {
  complexToTex,
  evalTime,
  finalValue,
  initialValue,
  inverseLaplace,
  inverseToTex,
  parseCoeffs,
  type Inverse,
  type Poly,
  polyDegree,
  polyToTex,
  texCoef,
} from "@/lib/laplace";

interface Preset {
  name: string;
  num: string;
  den: string;
}

const PRESETS: Preset[] = [
  { name: "10 / [s(s+2)]", num: "10", den: "1 2 0" },
  { name: "(s+10) / [s(s+20)(s+30)]", num: "1 10", den: "1 50 600 0" },
  { name: "Polos complejos", num: "100", den: "1 4 100 0" },
  { name: "Polo doble", num: "1 3", den: "1 4 5 2" },
  { name: "Impropia", num: "1 3 3", den: "1 3 2" },
  { name: "RLC del apunte", num: "0.2 400", den: "1 400 1000000" },
  { name: "Oscilación pura", num: "1", den: "1 0 4" },
];

const MAX_DEGREE = 6;

type Parsed =
  { error: string } | { error?: undefined; N: Poly; D: Poly; inv: Inverse };

function CoeffInput({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex flex-col gap-1 text-sm">
      <span className="text-muted">
        <Rich text={label} />
      </span>
      <input
        id={id}
        name={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        defaultValue={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error}
        className={`w-full min-w-0 rounded-md border bg-background px-2 py-1.5 font-mono tabular-nums outline-none focus:border-accent ${
          error ? "border-accent-2" : "border-border"
        }`}
      />
    </label>
  );
}

/** Time span to plot: enough decay of the slowest mode or a few periods. */
function plotSpan(poles: Array<{ re: number; im: number }>): number {
  const tol = 1e-9;
  const grow = Math.max(0, ...poles.map((p) => p.re));
  const decays = poles.filter((p) => p.re < -tol).map((p) => -p.re);
  const osc = poles
    .filter((p) => Math.abs(p.im) > tol)
    .map((p) => Math.abs(p.im));
  let span = 1;
  if (grow > tol) span = 4 / grow;
  else if (decays.length > 0) span = 5 / Math.min(...decays);
  else if (osc.length > 0) span = (6 * 2 * Math.PI) / Math.min(...osc);
  if (osc.length > 0 && grow <= tol)
    span = Math.max(span, (3 * 2 * Math.PI) / Math.min(...osc));
  return span;
}

export function LaplaceInverseCard() {
  const [num, setNum] = useState(PRESETS[1].num);
  const [den, setDen] = useState(PRESETS[1].den);
  const [preset, setPreset] = useState(1);
  // bumped only when a preset is chosen, to remount the uncontrolled inputs
  const [resetKey, setResetKey] = useState(0);

  const parsed = useMemo((): Parsed => {
    const N = parseCoeffs(num);
    const D = parseCoeffs(den);
    if (!N || !D)
      return {
        error:
          "Revisá los coeficientes: solo números separados por espacios o «;».",
      };
    if (D.every((x) => x === 0) || (D[0] === 0 && D.length === 1))
      return { error: "El denominador no puede ser cero." };
    if (polyDegree(D) < 1)
      return { error: "El denominador tiene que ser de grado 1 o más." };
    if (polyDegree(D) > MAX_DEGREE)
      return { error: `Hasta grado ${MAX_DEGREE} en el denominador.` };
    const inv = inverseLaplace(N, D);
    if (!inv.ok)
      return { error: "No se pudo antitransformar con esos coeficientes." };
    return { N, D, inv };
  }, [num, den]);

  const choose = (i: number) => {
    setPreset(i);
    setResetKey((k) => k + 1);
    setNum(PRESETS[i].num);
    setDen(PRESETS[i].den);
  };

  const result = parsed.error === undefined ? parsed : null;
  const view = useMemo(() => {
    if (!result) return null;
    const { inv, N, D } = result;
    const span = plotSpan(inv.poles.map((p) => p.p));
    const n = 400;
    const pts = Array.from({ length: n + 1 }, (_, k) => {
      const t = (span * k) / n;
      return [t, evalTime(inv, t)] as [number, number];
    });
    const ys = pts.map((p) => p[1]).filter(Number.isFinite);
    let lo = Math.min(0, ...ys);
    let hi = Math.max(0, ...ys);
    if (hi - lo < 1e-12) hi = lo + 1;
    const pad = (hi - lo) * 0.08;
    if (lo < 0) lo -= pad;
    hi += pad;
    return { span, pts, lo, hi, fv: finalValue(N, D), iv: initialValue(N, D) };
  }, [result]);

  return (
    <Card title="Antitransformada de N(s)/D(s)">
      <p className="mb-3 text-sm text-muted">
        <Rich text="Escribí los coeficientes en potencias decrecientes de $s$ (por ejemplo $s^2+3s+2$ es «1 3 2»). Se acepta coma decimal; separá con espacios o «;». Los ceros que faltan se escriben explícitos: $s^3+4s$ es «1 0 4 0»." />
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        {PRESETS.map((p, i) => (
          <Pill key={p.name} active={preset === i} onClick={() => choose(i)}>
            {p.name}
          </Pill>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="space-y-3" key={resetKey}>
          <CoeffInput
            label="Numerador $N(s)$"
            value={num}
            onChange={(v) => {
              setNum(v);
              setPreset(-1);
            }}
            error={parseCoeffs(num) === null}
          />
          <CoeffInput
            label="Denominador $D(s)$"
            value={den}
            onChange={(v) => {
              setDen(v);
              setPreset(-1);
            }}
            error={parseCoeffs(den) === null}
          />
        </div>
        <div className="space-y-4">
          {parsed.error !== undefined ? (
            <p className="text-sm text-accent-2" role="alert">
              {parsed.error}
            </p>
          ) : (
            result &&
            view && (
              <>
                <Tex
                  block
                  tex={`F(s)=\\dfrac{${polyToTex(result.N)}}{${polyToTex(result.D)}}`}
                />
                <div className="overflow-x-auto rounded-lg border border-border px-3 py-2">
                  <Tex block tex={inverseToTex(result.inv)} />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-3 text-sm">
                    <p className="font-semibold">Polos</p>
                    <ul className="mt-1 space-y-1">
                      {result.inv.poles.map((p, i) => (
                        <li key={i}>
                          <Tex tex={`p=${complexToTex(p.p)}`} />
                          {p.mult > 1 && (
                            <span className="text-muted">
                              {" "}
                              (multiplicidad {p.mult})
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 font-semibold">Ceros</p>
                    {result.inv.zeros.length === 0 ? (
                      <p className="text-muted">Sin ceros finitos.</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {result.inv.zeros.map((z, i) => (
                          <li key={i}>
                            <Tex tex={`z=${complexToTex(z)}`} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-lg border border-border p-3 text-sm">
                    <p className="font-semibold">Residuos</p>
                    <ul className="mt-1 space-y-1">
                      {result.inv.residues.flatMap((r, i) =>
                        r.residues.map((A, k) => (
                          <li key={`${i}-${k}`}>
                            <Tex
                              tex={`\\dfrac{A}{${sMinus(r.p)}${r.mult > 1 ? `^{${k + 1}}` : ""}},\\ A=${complexToTex(A)}`}
                            />
                          </li>
                        )),
                      )}
                    </ul>
                    {result.inv.impulses.length > 0 && (
                      <p className="mt-2 text-muted">
                        <Rich
                          text={`Parte polinómica: $${polyToTex(result.inv.polynomialPart)}$ (impulsos en $t=0$).`}
                        />
                      </p>
                    )}
                  </div>
                </div>

                <LineChart
                  series={[
                    { label: "f(t)", color: "var(--accent)", pts: view.pts },
                  ]}
                  xDomain={[0, view.span]}
                  yDomain={[view.lo, view.hi]}
                  xLabel="t"
                  yLabel="f(t)"
                  xFmt={(v) =>
                    fmt(v, view.span < 0.1 ? 3 : view.span < 1 ? 2 : 1)
                  }
                  yFmt={(v) =>
                    fmt(
                      v,
                      view.hi - view.lo < 0.1
                        ? 3
                        : view.hi - view.lo < 5
                          ? 2
                          : 1,
                    )
                  }
                />

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Stat
                    label="Valor final"
                    value={
                      view.fv.exists ? texFlat(view.fv.value) : "no existe"
                    }
                    hint={
                      view.fv.exists
                        ? "$\\lim_{s\\to0}sF(s)$"
                        : view.fv.reason === "unstable"
                          ? "hay polos en el semiplano derecho"
                          : view.fv.reason === "oscillating"
                            ? "polos sobre el eje imaginario (salvo uno en el origen)"
                            : undefined
                    }
                  />
                  <Stat
                    label="Valor inicial $f(0^+)$"
                    value={view.iv === null ? "impulsivo" : texFlat(view.iv)}
                    hint={
                      view.iv === null
                        ? "grado de N ≥ grado de D"
                        : "$\\lim_{s\\to\\infty}sF(s)$"
                    }
                  />
                  <Stat
                    label="Estable"
                    value={
                      result.inv.poles.every(
                        (p) => p.p.re < -1e-9 * (1 + abs(p.p)),
                      )
                        ? "sí"
                        : "no"
                    }
                    hint="todos los polos con parte real negativa"
                  />
                </div>
              </>
            )
          )}
        </div>
      </div>
    </Card>
  );
}

/** The factor (s − p) typeset for a pole p. */
function sMinus(p: Complex): string {
  if (p.im !== 0) return `(s-(${complexToTex(p)}))`;
  if (p.re === 0) return "s";
  const mag = texCoef(Math.abs(p.re));
  return `(s${p.re < 0 ? "+" : "-"}${mag})`;
}

/** Plain-text number (decimal comma) for a Stat value. */
function texFlat(x: number): string {
  return texCoef(x).replace("{,}", ",");
}
