"use client";

import { useMemo, useState } from "react";
import { LineChart, type Mark, type Series } from "@/components/LineChart";
import { Rich } from "@/components/Tex";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { fmt } from "@/lib/format";
import {
  firstOrder,
  overshoot,
  rCritParallel,
  rCritSeries,
  rlcSine,
  rlcStep,
  seriesRoots,
  timeSpan,
  type Damping,
  type Roots,
} from "@/lib/transient";

/** Time unit that keeps the numbers readable for a span of `span` seconds. */
function timeUnit(span: number): { k: number; name: string } {
  if (span >= 1) return { k: 1, name: "s" };
  if (span >= 1e-3) return { k: 1e3, name: "ms" };
  return { k: 1e6, name: "µs" };
}

function range(values: number[]): [number, number] {
  const v = values.filter(Number.isFinite);
  if (v.length === 0) return [0, 1];
  let lo = Math.min(...v);
  let hi = Math.max(...v);
  if (hi - lo < 1e-12) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.08;
  return [lo - pad, hi + pad];
}

const tickDigits = (a: number, b: number) => {
  const span = Math.abs(b - a);
  return span >= 50 ? 0 : span >= 5 ? 1 : span >= 0.5 ? 2 : 3;
};

// ── first order ───────────────────────────────────────────────────────────

type Kind = "RC" | "RL";
type Mode = "discharge" | "step";

export function FirstOrderCard() {
  const [kind, setKind] = useState<Kind>("RC");
  const [mode, setMode] = useState<Mode>("discharge");
  const [R, setR] = useState(2000);
  const [C, setC] = useState(10); // µF
  const [L, setL] = useState(400); // mH
  const [V, setV] = useState(100);
  const [x0, setX0] = useState(100);

  const rc = kind === "RC";
  const store = rc ? C * 1e-6 : L * 1e-3;
  const valid = R > 0 && store > 0;
  const tau = valid ? (rc ? R * store : store / R) : NaN;
  const xf = mode === "discharge" ? 0 : rc ? V : V / R;
  const unit = rc ? "V" : "A";
  const sym = rc ? "u_C" : "i_L";

  const span = 5.5 * tau;
  const tu = timeUnit(5 * tau);
  const curve: Array<[number, number]> = useMemo(
    () =>
      Number.isFinite(tau)
        ? Array.from({ length: 221 }, (_, k) => {
            const t = (span * k) / 220;
            return [t * tu.k, firstOrder(x0, xf, tau, t)] as [number, number];
          })
        : [],
    [tau, span, tu.k, x0, xf],
  );
  const series: Series[] = [
    { label: `${sym}(t)`, color: "var(--accent)", pts: curve },
    {
      label: `valor final ${fmt(xf, 2)} ${unit}`,
      color: "var(--muted)",
      dash: "4 4",
      pts: [
        [0, xf],
        [span * tu.k, xf],
      ],
    },
  ];
  const marks: Mark[] = [1, 2, 3, 4, 5].map((n) => ({
    x: n * tau * tu.k,
    y: firstOrder(x0, xf, tau, n * tau),
    label: `${n}τ`,
  }));
  const [ylo, yhi] = range([x0, xf]);

  return (
    <Card title="Primer orden">
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill active={rc} onClick={() => setKind("RC")}>
          RC (capacitor)
        </Pill>
        <Pill active={!rc} onClick={() => setKind("RL")}>
          RL (inductor)
        </Pill>
        <span className="mx-1 hidden w-px bg-border sm:block" />
        <Pill
          active={mode === "discharge"}
          onClick={() => setMode("discharge")}
        >
          Descarga (sin fuente)
        </Pill>
        <Pill active={mode === "step"} onClick={() => setMode("step")}>
          Escalón de continua
        </Pill>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,15rem)_1fr]">
        <div className="space-y-3">
          <NumField label="$R$" unit="Ω" value={R} onChange={setR} />
          {rc ? (
            <NumField label="$C$" unit="µF" value={C} onChange={setC} />
          ) : (
            <NumField label="$L$" unit="mH" value={L} onChange={setL} />
          )}
          {mode === "step" && (
            <NumField
              label="$V$ de la fuente"
              unit="V"
              value={V}
              onChange={setV}
            />
          )}
          <NumField
            key={kind}
            label={rc ? "$u_C(0^-)=u_C(0^+)$" : "$i_L(0^-)=i_L(0^+)$"}
            unit={unit}
            value={x0}
            onChange={setX0}
          />
        </div>
        <div className="space-y-4">
          {valid ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat
                  label="Constante de tiempo $\tau$"
                  value={`${fmt(tau * tu.k, 3)} ${tu.name}`}
                  hint={rc ? "$\\tau=RC$" : "$\\tau=L/R$"}
                />
                <Stat label={`Valor inicial`} value={`${fmt(x0, 3)} ${unit}`} />
                <Stat label="Valor final" value={`${fmt(xf, 3)} ${unit}`} />
                <Stat
                  label="Régimen en $5\tau$"
                  value={`${fmt(5 * tau * tu.k, 3)} ${tu.name}`}
                  hint={`${fmt((1 - Math.exp(-5)) * 100, 1)} % del cambio`}
                />
              </div>
              <LineChart
                series={series}
                marks={marks}
                xDomain={[0, span * tu.k]}
                yDomain={[ylo, yhi]}
                xLabel={`t (${tu.name})`}
                yLabel={`${sym} (${unit})`}
                xFmt={(v) => fmt(v, tickDigits(0, span * tu.k))}
                yFmt={(v) => fmt(v, tickDigits(ylo, yhi))}
                xTicks={5}
              />
              <p className="text-sm text-muted">
                <Rich
                  text={String.raw`$x(t)=x_f+(x(0^+)-x_f)\,e^{-t/\tau}$. ${
                    mode === "step"
                      ? rc
                        ? "Con la fuente conectada, el capacitor termina en $V$ (circuito abierto en continua)."
                        : "Con la fuente conectada, el inductor termina en $V/R$ (cortocircuito en continua)."
                      : "Sin fuente, el elemento se descarga hasta cero a través de $R$."
                  }`}
                />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              <Rich text={`Ingresá $R$ y ${rc ? "$C$" : "$L$"} positivos.`} />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

// ── series RLC ────────────────────────────────────────────────────────────

type Source = "step" | "free" | "sine";

const DAMPING_TEXT: Record<Damping, string> = {
  over: "Sobreamortiguado",
  critical: "Críticamente amortiguado",
  under: "Subamortiguado",
  undamped: "Sin amortiguamiento (R = 0)",
};

function rootsText(r: Roots): string {
  if (r.damping === "over") return `${fmt(r.p1.re, 1)} y ${fmt(r.p2.re, 1)}`;
  if (r.damping === "critical") return `${fmt(r.p1.re, 1)} (doble)`;
  return `${fmt(r.p1.re, 1)} ± j${fmt(r.p1.im, 1)}`;
}

export function SeriesRlcCard() {
  const [R, setR] = useState(40);
  const [L, setL] = useState(100); // mH
  const [C, setC] = useState(10); // µF
  const [source, setSource] = useState<Source>("step");
  const [Vs, setVs] = useState(50);
  const [f, setF] = useState(159.15);
  const [theta, setTheta] = useState(0);
  const [i0, setI0] = useState(0);
  const [u0, setU0] = useState(0);
  const [resetKey, setResetKey] = useState(0);

  const Ls = L * 1e-3;
  const Cs = C * 1e-6;
  const valid = R >= 0 && Ls > 0 && Cs > 0;
  const sine = source === "sine";
  const omega = 2 * Math.PI * f;
  const sineOk = !sine || (f > 0 && Number.isFinite(f));

  const calc = useMemo(() => {
    if (!valid || !sineOk) return null;
    const roots = seriesRoots(R, Ls, Cs);
    const sol = sine
      ? rlcSine({
          R,
          L: Ls,
          C: Cs,
          Vm: Vs,
          omega,
          theta: (theta * Math.PI) / 180,
          i0,
          u0,
        })
      : rlcStep({ R, L: Ls, C: Cs, Vs: source === "free" ? 0 : Vs, i0, u0 });
    let span = timeSpan(roots);
    if (sine) span = Math.max(span, Math.min(20, 6) * ((2 * Math.PI) / omega));
    const tu = timeUnit(span);
    const n = 400;
    const ts = Array.from({ length: n + 1 }, (_, k) => (span * k) / n);
    return {
      roots,
      tu,
      span,
      uC: ts.map((t) => [t * tu.k, sol.uC(t)] as [number, number]),
      i: ts.map((t) => [t * tu.k, sol.i(t)] as [number, number]),
    };
  }, [valid, sineOk, R, Ls, Cs, sine, source, Vs, omega, theta, i0, u0]);

  const rc = valid ? rCritSeries(Ls, Cs) : NaN;
  const rcp = valid ? rCritParallel(Ls, Cs) : NaN;
  const setRTo = (v: number) => {
    setR(v);
    setResetKey((k) => k + 1);
  };

  const uRange = calc
    ? range(calc.uC.map((p) => p[1]))
    : ([0, 1] as [number, number]);
  const iRange = calc
    ? range(calc.i.map((p) => p[1]))
    : ([0, 1] as [number, number]);

  return (
    <Card title="RLC serie">
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill active={source === "step"} onClick={() => setSource("step")}>
          Escalón de continua
        </Pill>
        <Pill active={source === "free"} onClick={() => setSource("free")}>
          Sin fuente (descarga)
        </Pill>
        <Pill active={sine} onClick={() => setSource("sine")}>
          Fuente senoidal
        </Pill>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,15rem)_1fr]">
        <div className="space-y-3" key={resetKey}>
          <NumField label="$R$" unit="Ω" value={R} onChange={setR} />
          <NumField label="$L$" unit="mH" value={L} onChange={setL} />
          <NumField label="$C$" unit="µF" value={C} onChange={setC} />
          {source !== "free" && (
            <NumField
              label={sine ? "$V_m$ de la fuente" : "$V_s$ del escalón"}
              unit="V"
              value={Vs}
              onChange={setVs}
            />
          )}
          {sine && (
            <>
              <NumField label="$f$" unit="Hz" value={f} onChange={setF} />
              <NumField
                label="$\theta$ (ángulo de cierre)"
                unit="°"
                value={theta}
                onChange={setTheta}
              />
            </>
          )}
          <NumField label="$i(0)$" unit="A" value={i0} onChange={setI0} />
          <NumField label="$u_C(0)$" unit="V" value={u0} onChange={setU0} />
          <div className="flex flex-wrap gap-2 pt-1">
            <Pill
              active={false}
              onClick={() => setRTo(Number((2 * rc).toPrecision(6)))}
            >
              R = 2·R crít.
            </Pill>
            <Pill
              active={false}
              onClick={() => setRTo(Number(rc.toPrecision(6)))}
            >
              R = R crítica
            </Pill>
            <Pill
              active={false}
              onClick={() => setRTo(Number((rc / 4).toPrecision(6)))}
            >
              R = R crít./4
            </Pill>
          </div>
        </div>
        <div className="space-y-4">
          {calc ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat
                  label="$\alpha=R/2L$"
                  value={`${fmt(calc.roots.alpha, 1)} s⁻¹`}
                />
                <Stat
                  label="$\omega_0=1/\sqrt{LC}$"
                  value={`${fmt(calc.roots.omega0, 1)} rad/s`}
                />
                <Stat
                  label="$\delta=\alpha/\omega_0$"
                  value={fmt(calc.roots.delta, 3)}
                />
                <Stat label="Raíces $p_{1,2}$" value={rootsText(calc.roots)} />
                <Stat
                  label="Caso"
                  value={DAMPING_TEXT[calc.roots.damping]}
                  hint={
                    calc.roots.damping === "under"
                      ? `$\\omega_d=${fmt(calc.roots.omegaD, 1)}$ rad/s`
                      : undefined
                  }
                />
                <Stat
                  label="$R_{crit}=2\sqrt{L/C}$"
                  value={`${fmt(rc, 2)} Ω`}
                  hint={`$R/R_{crit}=${fmt(R / rc, 3)}$`}
                />
                <Stat
                  label="$R_{crit}$ en paralelo"
                  value={`${fmt(rcp, 2)} Ω`}
                  hint="$\tfrac12\sqrt{L/C}$"
                />
                <Stat
                  label="Sobrepico del escalón"
                  value={
                    calc.roots.damping === "under" ||
                    calc.roots.damping === "undamped"
                      ? `${fmt(overshoot(calc.roots) * 100, 1)} %`
                      : "—"
                  }
                  hint="$e^{-\pi\alpha/\omega_d}$"
                />
              </div>
              <LineChart
                series={[
                  { label: "u_C(t)", color: "var(--accent)", pts: calc.uC },
                ]}
                xDomain={[0, calc.span * calc.tu.k]}
                yDomain={uRange}
                xLabel={`t (${calc.tu.name})`}
                yLabel="u_C (V)"
                xFmt={(v) => fmt(v, tickDigits(0, calc.span * calc.tu.k))}
                yFmt={(v) => fmt(v, tickDigits(uRange[0], uRange[1]))}
              />
              <LineChart
                series={[
                  { label: "i(t)", color: "var(--accent-2)", pts: calc.i },
                ]}
                xDomain={[0, calc.span * calc.tu.k]}
                yDomain={iRange}
                xLabel={`t (${calc.tu.name})`}
                yLabel="i (A)"
                xFmt={(v) => fmt(v, tickDigits(0, calc.span * calc.tu.k))}
                yFmt={(v) => fmt(v, tickDigits(iRange[0], iRange[1]))}
              />
              <p className="text-sm text-muted">
                <Rich
                  text={String.raw`Ecuación característica $p^2+2\alpha p+\omega_0^2=0$. Con $\delta>1$ las raíces son reales y distintas, con $\delta=1$ son iguales y con $\delta<1$ son complejas conjugadas $-\alpha\pm j\omega_d$. La corriente es $i=C\,du_C/dt$.`}
                />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              <Rich
                text={String.raw`Ingresá $R\ge 0$, $L>0$, $C>0$${sine ? " y $f>0$" : ""}.`}
              />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
