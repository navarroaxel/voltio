"use client";

import { useMemo, useState } from "react";
import {
  asymMagDb,
  bodeMagDb,
  complexPole,
  dampingCase,
  realZero,
  resonance,
  secondOrderFormulas,
  secondOrderPoles,
  secondOrderStepWithZero,
  stepMetrics,
  type Factor,
} from "@/lib/bode";
import { c } from "@/lib/complex";
import { fmt } from "@/lib/format";
import { LineChart } from "@/components/LineChart";
import { Rich } from "@/components/Tex";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { BodePlot, CurveLegend, logGrid } from "@/components/diagrams/BodePlot";
import { PoleMap } from "@/components/diagrams/PoleMap";

const PRESETS = [
  { id: "sobre", label: "Sobreamortiguado", wn: 10, delta: 1.6 },
  { id: "critico", label: "Crítico", wn: 10, delta: 1 },
  { id: "sub", label: "Subamortiguado", wn: 10, delta: 0.4 },
  { id: "osc", label: "Oscilatorio (sin pérdidas)", wn: 10, delta: 0 },
] as const;

type ZeroMode = "none" | "lhp" | "rhp";

const CASE_TEXT: Record<ReturnType<typeof dampingCase>, string> = {
  sobreamortiguado:
    "Dos polos reales distintos: no hay oscilación, la respuesta sube lenta, dominada por el polo más cercano al origen.",
  crítico:
    "Polo doble real en −ωn: la respuesta más rápida que no sobrepasa el valor final.",
  subamortiguado:
    "Par de polos complejos conjugados con parte real negativa: la respuesta oscila alrededor del valor final y las oscilaciones se apagan con e^(−δωn·t).",
  oscilatorio:
    "Polos imaginarios puros en ±jωn: oscilación sostenida de frecuencia ωn, sin amortiguar (en el límite de la estabilidad).",
  inestable: "Polos en el semiplano derecho: la respuesta crece.",
};

export function PolesZerosSim() {
  const [wn, setWn] = useState(10);
  const [delta, setDelta] = useState(0.4);
  const [zeroMode, setZeroMode] = useState<ZeroMode>("none");
  const [zeroMag, setZeroMag] = useState(20);
  const [reset, setReset] = useState(0);

  const sz =
    zeroMode === "none" || !(zeroMag > 0)
      ? Infinity
      : zeroMode === "lhp"
        ? -zeroMag
        : zeroMag;

  const model = useMemo(() => {
    const poles = secondOrderPoles(wn, delta);
    // time window
    let tMax: number;
    if (delta === 0) tMax = (6 * 2 * Math.PI) / wn;
    else if (delta < 1) tMax = Math.min(8 / (delta * wn), 200 / wn);
    else tMax = 5 / (wn * (delta - Math.sqrt(delta * delta - 1)));
    const n = 600;
    const ts = Array.from({ length: n + 1 }, (_, i) => (tMax * i) / n);
    const ys = ts.map((t) => secondOrderStepWithZero(wn, delta, sz, t));
    const numeric = stepMetrics(ts, ys, 1);
    const closed = secondOrderFormulas(wn, delta);
    // Bode
    const factors: Factor[] = [complexPole(wn, delta)];
    if (Number.isFinite(sz)) factors.push(realZero(Math.abs(sz), sz < 0));
    const lo = Math.floor(Math.log10(wn) - 1.5);
    const hi = Math.ceil(Math.log10(wn) + 1.5);
    const xs = logGrid(lo, hi, 300);
    const mag = xs.map((x) => bodeMagDb(factors, 10 ** x));
    const asym = xs.map((x) => asymMagDb(factors, 10 ** x));
    return {
      poles,
      tMax,
      ts,
      ys,
      numeric,
      closed,
      factors,
      lo,
      hi,
      xs,
      mag,
      asym,
    };
  }, [wn, delta, sz]);

  const res = resonance(wn, delta);
  const hasZero = Number.isFinite(sz);
  const useFormulas = !hasZero && delta > 0 && delta < 1;
  const metrics = useFormulas ? model.closed : model.numeric;
  const finiteMags = model.mag.filter(Number.isFinite);
  const yMax = Math.ceil((Math.max(...finiteMags, 0) + 5) / 10) * 10;
  const yMin = Math.floor((Math.min(...finiteMags, -20) - 5) / 20) * 20;
  const yStep = Math.max(10, Math.ceil((yMax - yMin) / 6 / 10) * 10);
  const stepYMax = Math.max(1.2, ...model.ys.filter(Number.isFinite)) * 1.05;
  const stepYMin = Math.min(0, ...model.ys.filter(Number.isFinite)) * 1.1;

  const curves = [
    {
      label: "Asintótico",
      color: "var(--accent-2)",
      dash: "6 4",
      pts: model.xs.map((x, i) => [x, model.asym[i]] as [number, number]),
    },
    {
      label: "Real",
      color: "var(--accent)",
      pts: model.xs.map((x, i) => [x, model.mag[i]] as [number, number]),
    },
  ];

  const poles = model.poles;
  const polesText =
    poles[0].im === 0
      ? `s = ${fmt(poles[0].re, 3)} y s = ${fmt(poles[1].re, 3)}`
      : `s = ${fmt(poles[0].re, 3)} ± j${fmt(poles[0].im, 3)}`;

  return (
    <div className="space-y-4">
      <Card title="Sistema">
        <p className="mb-3 text-sm text-muted">
          <Rich text="$G(s)=\dfrac{\omega_n^2}{s^2+2\delta\omega_n s+\omega_n^2}$; con un cero real opcional: se multiplica por $(1-s/s_z)$, con ganancia en continua igual a 1." />
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Pill
              key={p.id}
              active={wn === p.wn && delta === p.delta}
              onClick={() => {
                setWn(p.wn);
                setDelta(p.delta);
              }}
            >
              {p.label}
            </Pill>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider
            label="Frecuencia natural $\omega_n$"
            value={wn}
            min={1}
            max={50}
            step={0.5}
            onChange={setWn}
            display={`${fmt(wn, 1)} rad/s`}
          />
          <Slider
            label="Amortiguamiento relativo $\delta$"
            value={delta}
            min={0}
            max={2}
            step={0.01}
            onChange={(v) => setDelta(Math.round(v * 100) / 100)}
            display={fmt(delta, 2)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <span className="text-sm text-muted">Cero real:</span>
          <Pill
            active={zeroMode === "none"}
            onClick={() => setZeroMode("none")}
          >
            sin cero
          </Pill>
          <Pill active={zeroMode === "lhp"} onClick={() => setZeroMode("lhp")}>
            semiplano izquierdo
          </Pill>
          <Pill active={zeroMode === "rhp"} onClick={() => setZeroMode("rhp")}>
            semiplano derecho (fase no mínima)
          </Pill>
          {zeroMode !== "none" && (
            <div className="w-40">
              <NumField
                key={reset}
                label="$|s_z|$"
                unit="rad/s"
                value={zeroMag}
                onChange={setZeroMag}
              />
            </div>
          )}
          {zeroMode !== "none" && (
            <button
              type="button"
              className="rounded-md border border-border px-2 py-1 text-sm text-muted hover:text-foreground"
              onClick={() => {
                setZeroMag(20);
                setReset((r) => r + 1);
              }}
            >
              restablecer
            </button>
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Mapa de polos y ceros">
          <PoleMap
            poles={poles}
            zeros={Number.isFinite(sz) ? [c(sz, 0)] : []}
            span={Math.max(
              wn * 1.5,
              Number.isFinite(sz) ? Math.abs(sz) * 1.3 : 0,
              5,
            )}
          />
          <p className="mt-2 text-sm">
            <strong>{dampingCase(delta)}</strong>:{" "}
            {CASE_TEXT[dampingCase(delta)]}
          </p>
          <p className="mt-1 text-sm text-muted">Polos: {polesText}.</p>
        </Card>

        <Card title="Respuesta al escalón">
          <LineChart
            series={[
              {
                label: "y(t)",
                color: "var(--accent)",
                pts: model.ts.map(
                  (t, i) => [t, model.ys[i]] as [number, number],
                ),
              },
              {
                label: "valor final",
                color: "var(--muted)",
                dash: "4 4",
                pts: [
                  [0, 1],
                  [model.tMax, 1],
                ],
              },
            ]}
            xDomain={[0, model.tMax]}
            yDomain={[stepYMin, stepYMax]}
            xLabel="t (s)"
            yLabel="y(t)"
            xFmt={(v) => fmt(v, v < 1 ? 2 : 1)}
            yFmt={(v) => fmt(v, 1)}
          />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat
              label="Sobrepico"
              value={`${fmt(metrics.overshootPct, 1)} %`}
              hint={
                useFormulas
                  ? "$e^{-\\pi\\delta/\\sqrt{1-\\delta^2}}$"
                  : "numérico"
              }
            />
            <Stat
              label="Tiempo de pico"
              value={
                metrics.peakTime === null
                  ? "—"
                  : `${fmt(metrics.peakTime * 1000, 1)} ms`
              }
              hint={useFormulas ? "$\\pi/\\omega_d$" : "numérico"}
            />
            <Stat
              label="Asentamiento 2 %"
              value={
                metrics.settlingTime === null
                  ? "—"
                  : `${fmt(metrics.settlingTime * 1000, 0)} ms`
              }
              hint={
                useFormulas ? "$\\approx 4/(\\delta\\omega_n)$" : "numérico"
              }
            />
          </div>
          {zeroMode === "rhp" && (
            <p className="mt-2 text-sm text-muted">
              El cero en el semiplano derecho hace que la respuesta arranque en
              sentido contrario (subimpulso) antes de ir al valor final.
            </p>
          )}
          {zeroMode === "lhp" && (
            <p className="mt-2 text-sm text-muted">
              Un cero cercano al origen acelera la respuesta y aumenta el
              sobrepico.
            </p>
          )}
        </Card>
      </div>

      <Card title="Módulo en función de la frecuencia">
        <BodePlot
          curves={curves}
          xRange={[model.lo, model.hi]}
          yDomain={[yMin, yMax]}
          yStep={yStep}
          yLabel="Módulo (dB)"
          vlines={[Math.log10(wn)]}
          marks={
            res
              ? [
                  {
                    x: Math.log10(res.wr),
                    y: res.mrDb,
                    label: `Mr = ${fmt(res.mrDb, 1)} dB`,
                    anchor: "start",
                  },
                ]
              : []
          }
        />
        <CurveLegend curves={curves} />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat
            label="$Q=1/(2\delta)$"
            value={delta > 0 ? fmt(1 / (2 * delta), 2) : "—"}
          />
          <Stat
            label="Frecuencia de resonancia"
            value={res ? `${fmt(res.wr, 2)} rad/s` : "no hay"}
            hint="$\omega_n\sqrt{1-2\delta^2}$, solo si $\delta<0{,}707$"
          />
          <Stat
            label="Pico $M_r$"
            value={res ? `${fmt(res.mr, 3)} (${fmt(res.mrDb, 2)} dB)` : "—"}
            hint="$1/(2\delta\sqrt{1-\delta^2})$"
          />
          <Stat label="Ganancia en continua" value="1 (0 dB)" />
        </div>
      </Card>
    </div>
  );
}
