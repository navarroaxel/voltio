"use client";

import { useMemo, useState } from "react";
import {
  asymMagDb,
  asymPhaseDeg,
  asymptoteSegments,
  bodeMagDb,
  bodePhaseDeg,
  complexPole,
  complexZero,
  corners,
  gain,
  gainDb,
  highFrequencySlope,
  isValidFactor,
  lowFrequencyAsymptote,
  origin,
  realPole,
  realZero,
  resonance,
  type Factor,
} from "@/lib/bode";
import { fmt, fmtTrim } from "@/lib/format";
import { Rich } from "@/components/Tex";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { BodePlot, CurveLegend, logGrid } from "@/components/diagrams/BodePlot";

interface Item {
  id: number;
  f: Factor;
  /** gain entered in dB (only for `gain`) */
  db?: boolean;
  /** negative sign of the gain in dB mode */
  neg?: boolean;
  /** raw dB value while in dB mode */
  dbValue?: number;
}

interface Preset {
  id: string;
  label: string;
  items: Factor[];
  note: string;
}

const PRESETS: Preset[] = [
  {
    id: "examen",
    label: "G del examen",
    note: "G(s) = 40(s+10)/((s+20)(s+30)): cero en 10, polos en 20 y 30, G(0) = 2/3.",
    items: [gain(2 / 3), realZero(10), realPole(20), realPole(30)],
  },
  {
    id: "banda",
    label: "Pasa-banda Q = 1000",
    note: "T(s) = (s/R₁C)/(s² + s/R₁C + 1/LC) con R₁ = 1 kΩ, L = 1 µH, C = 1 µF.",
    items: [gain(1e-9), origin(1), complexPole(1e6, 5e-4)],
  },
  {
    id: "pb1",
    label: "Pasa-bajos de 1.er orden",
    note: "RC con ωc = 10⁴ rad/s.",
    items: [gain(1), realPole(1e4)],
  },
  {
    id: "slide",
    label: "Ejemplo de la cátedra",
    note: "G(s) = 10(s+3)/[s(s+2)(s²+s+2)], con ωn = √2 y δ = 0,3536.",
    items: [
      gain(7.5),
      realZero(3),
      origin(-1),
      realPole(2),
      complexPole(Math.SQRT2, 0.3536),
    ],
  },
  {
    id: "sintesis",
    label: "100 dB y polos a 10 Hz y 1 MHz",
    note: "Ejemplo de síntesis: A(0) = 100 dB, ω₁ = 2π·10, ω₂ = 2π·10⁶.",
    items: [
      gainDb(100),
      realPole(2 * Math.PI * 10),
      realPole(2 * Math.PI * 1e6),
    ],
  },
  {
    id: "allpass",
    label: "Pasa-todo",
    note: "(1 − s)/(1 + s): módulo constante, fase de 0° a −180°.",
    items: [realZero(1, false), realPole(1, true)],
  },
];

let nextId = 1;
const toItems = (fs: Factor[]): Item[] => fs.map((f) => ({ id: nextId++, f }));

const kindName = (f: Factor) => {
  switch (f.kind) {
    case "gain":
      return "Ganancia $K_B$";
    case "origin":
      return "Origen $s^n$";
    case "real":
      return f.type === "zero" ? "Cero real" : "Polo real";
    case "complex":
      return f.type === "zero"
        ? "Par de ceros complejos"
        : "Par de polos complejos";
  }
};

function describe(f: Factor): string {
  switch (f.kind) {
    case "gain":
      return `KB = ${fmt(f.k, 4)}`;
    case "origin":
      return `s^${f.n}`;
    case "real":
      return `${f.type === "zero" ? "cero" : "polo"} en ${f.minimumPhase ? "−" : "+"}${fmtTrim(f.w)}`;
    case "complex":
      return `ωn = ${fmtTrim(f.wn)}, δ = ${fmt(f.delta, 4)}`;
  }
}

export function BodeSim() {
  const [version, setVersion] = useState(0);
  const [presetId, setPresetId] = useState("examen");
  const [items, setItems] = useState<Item[]>(() => toItems(PRESETS[0].items));

  const load = (p: Preset) => {
    setPresetId(p.id);
    setItems(toItems(p.items));
    setVersion((v) => v + 1);
  };

  const update = (id: number, patch: (it: Item) => Item) =>
    setItems((xs) => xs.map((x) => (x.id === id ? patch(x) : x)));
  const remove = (id: number) => {
    setPresetId("");
    setItems((xs) => xs.filter((x) => x.id !== id));
  };
  const add = (f: Factor) => {
    setPresetId("");
    setItems((xs) => [...xs, { id: nextId++, f }]);
  };

  const factors = useMemo(
    () => items.map((i) => i.f).filter(isValidFactor),
    [items],
  );

  const view = useMemo(() => {
    const cs = corners(factors);
    const logs = cs.map((k) => Math.log10(k.w));
    const lo = Math.floor((logs.length ? Math.min(...logs) : 0) - 1);
    const hi = Math.ceil((logs.length ? Math.max(...logs) : 2) + 1);
    const xs = logGrid(lo, hi, 400);
    const mag = xs.map((x) => bodeMagDb(factors, 10 ** x));
    const asym = xs.map((x) => asymMagDb(factors, 10 ** x));
    const ph = xs.map((x) => bodePhaseDeg(factors, 10 ** x));
    const phAsym = xs.map((x) => asymPhaseDeg(factors, 10 ** x));
    return { cs, lo, hi, xs, mag, asym, ph, phAsym };
  }, [factors]);

  const fin = (a: number[]) => a.filter(Number.isFinite);
  const allMag = [...fin(view.mag), ...fin(view.asym)];
  const mMax = allMag.length
    ? Math.ceil((Math.max(...allMag) + 5) / 20) * 20
    : 20;
  const mMin = allMag.length
    ? Math.floor((Math.min(...allMag) - 5) / 20) * 20
    : -20;
  const magStep = Math.max(20, Math.ceil((mMax - mMin) / 6 / 20) * 20);
  const allPh = [...fin(view.ph), ...fin(view.phAsym)];
  const pMax = allPh.length
    ? Math.ceil((Math.max(...allPh) + 1) / 45) * 45
    : 90;
  const pMin = allPh.length
    ? Math.floor((Math.min(...allPh) - 1) / 45) * 45
    : -90;
  const phStep = Math.max(45, Math.ceil((pMax - pMin) / 8 / 45) * 45);

  const magCurves = [
    {
      label: "Asintótico",
      color: "var(--accent-2)",
      dash: "6 4",
      pts: view.xs.map((x, i) => [x, view.asym[i]] as [number, number]),
    },
    {
      label: "Real",
      color: "var(--accent)",
      pts: view.xs.map((x, i) => [x, view.mag[i]] as [number, number]),
    },
  ];
  const phCurves = [
    {
      label: "Asintótico",
      color: "var(--accent-2)",
      dash: "6 4",
      pts: view.xs.map((x, i) => [x, view.phAsym[i]] as [number, number]),
    },
    {
      label: "Real",
      color: "var(--accent)",
      pts: view.xs.map((x, i) => [x, view.ph[i]] as [number, number]),
    },
  ];

  const segs = asymptoteSegments(factors);
  const low = lowFrequencyAsymptote(factors);
  const vl = view.cs.map((k) => Math.log10(k.w));
  const peaks = factors.flatMap((f) =>
    f.kind === "complex" && f.type === "pole" && f.order === 1
      ? [resonance(f.wn, f.delta)].filter((r) => r !== null)
      : [],
  );
  const preset = PRESETS.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <Card title="Factores de G(s) en forma de Bode">
        <p className="mb-3 text-sm text-muted">
          <Rich text="$G(s)=K_B\, s^n \prod(1\pm s/\omega_i)^{\pm1}\prod(1+2\delta s/\omega_n+s^2/\omega_n^2)^{\pm1}$. Cada factor aporta su módulo y su fase; el diagrama es la suma." />
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Pill key={p.id} active={presetId === p.id} onClick={() => load(p)}>
              {p.label}
            </Pill>
          ))}
        </div>
        {preset && <p className="mb-3 text-sm text-muted">{preset.note}</p>}

        <ul className="space-y-2">
          {items.map((it) => (
            <li
              key={`${it.id}-${version}`}
              className="flex flex-wrap items-end gap-3 rounded-lg border border-border p-3"
            >
              <span className="min-w-36 text-sm font-medium">
                <Rich text={kindName(it.f)} />
              </span>
              <FactorFields item={it} update={update} />
              <span className="ml-auto flex items-center gap-3 text-xs text-muted">
                {describe(it.f)}
                <button
                  type="button"
                  onClick={() => remove(it.id)}
                  className="rounded-md border border-border px-2 py-1 text-sm hover:text-foreground"
                  aria-label="Quitar factor"
                >
                  Quitar
                </button>
              </span>
            </li>
          ))}
          {items.length === 0 && (
            <li className="text-sm text-muted">No hay factores: G(s) = 1.</li>
          )}
        </ul>

        <div className="mt-3 flex flex-wrap gap-2">
          <AddBtn onClick={() => add(gain(1))}>+ Ganancia</AddBtn>
          <AddBtn onClick={() => add(origin(-1))}>
            + Integrador / derivador
          </AddBtn>
          <AddBtn onClick={() => add(realZero(10))}>+ Cero real</AddBtn>
          <AddBtn onClick={() => add(realPole(10))}>+ Polo real</AddBtn>
          <AddBtn onClick={() => add(complexPole(10, 0.3))}>
            + Polos complejos
          </AddBtn>
          <AddBtn onClick={() => add(complexZero(10, 0.3))}>
            + Ceros complejos
          </AddBtn>
        </div>
      </Card>

      <Card title="Diagrama de Bode">
        <div className="space-y-2">
          <BodePlot
            curves={magCurves}
            xRange={[view.lo, view.hi]}
            yDomain={[mMin, mMax]}
            yStep={magStep}
            yLabel="Módulo (dB)"
            vlines={vl}
            height={240}
          />
          <BodePlot
            curves={phCurves}
            xRange={[view.lo, view.hi]}
            yDomain={[pMin, pMax]}
            yStep={phStep}
            yLabel="Fase (°)"
            vlines={vl}
            height={240}
          />
          <CurveLegend curves={magCurves} />
        </div>
      </Card>

      <Card title="Lectura del diagrama">
        <div className="grid gap-2 sm:grid-cols-3">
          <Stat
            label="Asíntota a baja frecuencia"
            value={`${fmt(low.slope, 0)} dB/déc`}
            hint={
              low.dcGainDb !== null
                ? `G(0) = ${fmt(low.dcGainDb, 2)} dB`
                : `vale ${fmt(low.dbAtOne, 2)} dB en ω = 1`
            }
          />
          <Stat
            label="Pendiente a alta frecuencia"
            value={`${fmt(highFrequencySlope(factors), 0)} dB/déc`}
          />
          <Stat
            label="Picos de resonancia"
            value={
              peaks.length
                ? peaks
                    .map(
                      (r) => `${fmt(r!.mrDb, 2)} dB a ${fmt(r!.wr, 2)} rad/s`,
                    )
                    .join("; ")
                : "ninguno"
            }
            hint="solo pares de polos con $\delta<0{,}707$"
          />
        </div>

        <h3 className="mt-4 mb-1 text-sm font-semibold">
          Pendiente de la asíntota por tramos
        </h3>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th>Desde (rad/s)</th>
                <th>Hasta (rad/s)</th>
                <th>Pendiente</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {segs.map((s, i) => (
                <tr key={i}>
                  <td>{s.from === 0 ? "0" : fmtTrim(s.from)}</td>
                  <td>{Number.isFinite(s.to) ? fmtTrim(s.to) : "∞"}</td>
                  <td>{fmt(s.slope, 0)} dB/déc</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-4 mb-1 text-sm font-semibold">
          Frecuencias de esquina
        </h3>
        {view.cs.length === 0 ? (
          <p className="text-sm text-muted">No hay frecuencias de esquina.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th>ω (rad/s)</th>
                  <th>f (Hz)</th>
                  <th>Tipo</th>
                  <th>Cambio de pendiente</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {view.cs.map((k, i) => (
                  <tr key={i}>
                    <td>{fmtTrim(k.w)}</td>
                    <td>{fmtTrim(k.w / (2 * Math.PI))}</td>
                    <td className="font-sans">
                      {k.type === "zero" ? "cero" : "polo"}{" "}
                      {k.kind === "complex" ? "complejo" : "real"}
                      {k.minimumPhase ? "" : " (fase no mínima)"}
                      {k.order > 1 ? ` ×${k.order}` : ""}
                    </td>
                    <td>
                      {k.slopeChange > 0 ? "+" : ""}
                      {fmt(k.slopeChange, 0)} dB/déc
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function AddBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-border px-3 py-1 text-sm text-muted hover:border-accent hover:text-foreground"
    >
      {children}
    </button>
  );
}

function FactorFields({
  item,
  update,
}: {
  item: Item;
  update: (id: number, patch: (it: Item) => Item) => void;
}) {
  const { f, id } = item;
  const set = (g: Factor) => update(id, (it) => ({ ...it, f: g }));
  switch (f.kind) {
    case "gain": {
      const db = !!item.db;
      return (
        <>
          <div className="w-36">
            <NumField
              label={db ? "$K_B$ (dB)" : "$K_B$ (veces)"}
              value={
                db ? (item.dbValue ?? 20 * Math.log10(Math.abs(f.k))) : f.k
              }
              onChange={(v) =>
                update(id, (it) => ({
                  ...it,
                  dbValue: db ? v : it.dbValue,
                  f: db ? gain((it.neg ? -1 : 1) * 10 ** (v / 20)) : gain(v),
                }))
              }
            />
          </div>
          <Pill
            active={db}
            onClick={() =>
              update(id, (it) => ({
                ...it,
                db: !it.db,
                dbValue: 20 * Math.log10(Math.abs(f.k)),
                neg: f.k < 0,
              }))
            }
          >
            en dB
          </Pill>
        </>
      );
    }
    case "origin":
      return (
        <div className="w-36">
          <NumField
            label="$n$ en $s^n$ (−1 integrador)"
            value={f.n}
            step="1"
            onChange={(v) => Number.isInteger(v) && set(origin(v))}
          />
        </div>
      );
    case "real":
      return (
        <>
          <div className="w-36">
            <NumField
              label="$\omega_i$ (rad/s)"
              value={f.w}
              onChange={(v) => set({ ...f, w: v })}
            />
          </div>
          <div className="w-20">
            <NumField
              label="orden"
              value={f.order}
              step="1"
              onChange={(v) =>
                Number.isInteger(v) && v >= 1 && set({ ...f, order: v })
              }
            />
          </div>
          <Pill
            active={!f.minimumPhase}
            onClick={() => set({ ...f, minimumPhase: !f.minimumPhase })}
          >
            fase no mínima (semiplano derecho)
          </Pill>
        </>
      );
    case "complex":
      return (
        <>
          <div className="w-36">
            <NumField
              label="$\omega_n$ (rad/s)"
              value={f.wn}
              onChange={(v) => set({ ...f, wn: v })}
            />
          </div>
          <div className="w-28">
            <NumField
              label="$\delta$"
              value={f.delta}
              onChange={(v) => set({ ...f, delta: v })}
            />
          </div>
        </>
      );
  }
}
