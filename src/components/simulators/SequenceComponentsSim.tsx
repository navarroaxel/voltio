"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import {
  PHASE_COLORS,
  SequenceDecomposition,
  SequencePhasorPlot,
} from "@/components/diagrams/SequencePhasorPlot";
import { StarLoadDiagram } from "@/components/diagrams/SequenceNetworks";
import { polarText, ZInput } from "@/components/simulators/sequence-ui";
import { abs, c, div, polarDeg, sub, type Complex } from "@/lib/complex";
import { fmt } from "@/lib/format";
import {
  balancedSource,
  solveStarDirect,
  solveStarSequence,
  toSequence,
  unbalanceFactors,
  type Triplet,
} from "@/lib/sequence";

// ---------------------------------------------------------------------------
// Tab 1: a triplet and its sequence components
// ---------------------------------------------------------------------------

interface TripletPreset {
  id: string;
  label: string;
  mags: [number, number, number];
  angs: [number, number, number];
}

/** Line currents of the lab (R = 140 Ω, 140 Ω ∥ 24 µF, 16 µF, no neutral), computed with the engine. */
function labCurrents(): {
  mags: [number, number, number];
  angs: [number, number, number];
} {
  const r = solveStarSequence({
    e: balancedSource(120, "direct"),
    z: LAB_LOAD,
    zn: null,
  });
  return {
    mags: r.i.map((x) => Math.round(abs(x) * 1e4) / 1e4) as [
      number,
      number,
      number,
    ],
    angs: r.i.map(
      (x) => Math.round((Math.atan2(x.im, x.re) * 180 * 1e2) / Math.PI) / 1e2,
    ) as [number, number, number],
  };
}

const W50 = 2 * Math.PI * 50;
const LAB_LOAD: Triplet = [
  c(140, 0),
  div(c(1, 0), c(1 / 140, W50 * 24e-6)),
  c(0, -1 / (W50 * 16e-6)),
];
const LAB = labCurrents();

const TRIPLET_PRESETS: TripletPreset[] = [
  {
    id: "direct",
    label: "Equilibrada directa",
    mags: [10, 10, 10],
    angs: [0, -120, 120],
  },
  {
    id: "inverse",
    label: "Equilibrada inversa",
    mags: [10, 10, 10],
    angs: [0, 120, -120],
  },
  {
    id: "one",
    label: "Una sola fase (carga monofásica)",
    mags: [10, 0, 0],
    angs: [0, 0, 0],
  },
  {
    id: "bc",
    label: "Carga entre b y c",
    mags: [0, 10, 10],
    angs: [0, -90, 90],
  },
  { id: "lab", label: "Corrientes del laboratorio", ...LAB },
  {
    id: "example",
    label: "Ejemplo del apunte",
    mags: [10, 6, 4],
    angs: [0, -90, 150],
  },
];

function TripletTab() {
  const [presetId, setPresetId] = useState("example");
  const preset = TRIPLET_PRESETS.find((p) => p.id === presetId)!;
  const [mags, setMags] = useState<[number, number, number]>(preset.mags);
  const [angs, setAngs] = useState<[number, number, number]>(preset.angs);
  const [name, setName] = useState<"I" | "U">("I");
  const [version, setVersion] = useState(0);

  const choose = (p: TripletPreset) => {
    setPresetId(p.id);
    setMags(p.mags);
    setAngs(p.angs);
    setVersion((v) => v + 1);
  };

  const valid = mags.every((m) => Number.isFinite(m) && m >= 0);
  const t = mags.map((m, k) => polarDeg(m, angs[k])) as Triplet;
  const seq = toSequence(t);
  const f = unbalanceFactors(seq);
  const letters = ["a", "b", "c"];
  const unit = name === "I" ? "A" : "V";

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {TRIPLET_PRESETS.map((p) => (
            <Pill
              key={p.id}
              active={presetId === p.id}
              onClick={() => choose(p)}
            >
              {p.label}
            </Pill>
          ))}
        </div>
        <div className="flex gap-2">
          <Pill active={name === "I"} onClick={() => setName("I")}>
            Corrientes
          </Pill>
          <Pill active={name === "U"} onClick={() => setName("U")}>
            Tensiones
          </Pill>
        </div>
        <div key={version} className="space-y-3">
          {letters.map((l, k) => (
            <div key={l} className="grid grid-cols-2 gap-2">
              <NumField
                label={`$|${name}_${l}|$`}
                unit={unit}
                value={mags[k]}
                onChange={(v) =>
                  setMags(
                    (m) =>
                      m.map((x, i) => (i === k ? v : x)) as [
                        number,
                        number,
                        number,
                      ],
                  )
                }
              />
              <NumField
                label={`ángulo de $${name}_${l}$`}
                unit="°"
                value={angs[k]}
                onChange={(v) =>
                  setAngs(
                    (m) =>
                      m.map((x, i) => (i === k ? v : x)) as [
                        number,
                        number,
                        number,
                      ],
                  )
                }
              />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        {valid ? (
          <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[0, 1, 2].map((k) => (
                <Stat
                  key={k}
                  label={`$${name}_{a${k}}$`}
                  value={polarText(seq[k], 3)}
                  hint={k === 0 ? "homopolar" : k === 1 ? "directa" : "inversa"}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Stat
                label={`$${name}_2/${name}_1$`}
                value={
                  Number.isFinite(f.neg) ? `${fmt(f.neg * 100, 1)} %` : "—"
                }
                hint="factor de desequilibrio inverso"
              />
              <Stat
                label={`$${name}_0/${name}_1$`}
                value={
                  Number.isFinite(f.zero) ? `${fmt(f.zero * 100, 1)} %` : "—"
                }
                hint="factor de desequilibrio homopolar"
              />
            </div>
            <SequenceDecomposition mags={mags} angs={angs} name={name} />
            <p className="text-sm text-muted">
              <Rich
                text={`Comprobación: la suma $${name}_0+${name}_1+${name}_2$ de cada fase reproduce la terna original (cadena de vectores de abajo).`}
              />
            </p>
          </>
        ) : (
          <p className="text-sm text-muted">
            Ingresá módulos no negativos para ver la descomposición.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 2: unbalanced star load
// ---------------------------------------------------------------------------

interface LoadParams {
  za: Complex;
  zb: Complex;
  zc: Complex;
  neutral: boolean;
  zn: Complex;
  zl: Complex;
  e: number;
  order: "direct" | "inverse";
}

const LOAD_PRESETS: { id: string; label: string; p: LoadParams }[] = [
  {
    id: "exam1",
    label: "Final 29/07/2024",
    p: {
      za: c(10, -5),
      zb: c(8, 5),
      zc: c(12, 0),
      neutral: true,
      zn: c(2, 0),
      zl: c(2, 0),
      e: 100,
      order: "direct",
    },
  },
  {
    id: "lab",
    label: "Laboratorio (sin neutro)",
    p: {
      za: LAB_LOAD[0],
      zb: LAB_LOAD[1],
      zc: LAB_LOAD[2],
      neutral: false,
      zn: c(0, 0),
      zl: c(0, 0),
      e: 120,
      order: "direct",
    },
  },
  {
    id: "lab-inv",
    label: "Laboratorio, secuencia inversa",
    p: {
      za: LAB_LOAD[0],
      zb: LAB_LOAD[1],
      zc: LAB_LOAD[2],
      neutral: false,
      zn: c(0, 0),
      zl: c(0, 0),
      e: 120,
      order: "inverse",
    },
  },
];

function LoadTab() {
  const [presetId, setPresetId] = useState("exam1");
  const [p, setP] = useState<LoadParams>(LOAD_PRESETS[0].p);
  const [version, setVersion] = useState(0);
  const set = (patch: Partial<LoadParams>) => setP((q) => ({ ...q, ...patch }));

  const inp = {
    e: balancedSource(p.e, p.order),
    z: [p.za, p.zb, p.zc] as Triplet,
    zn: p.neutral ? p.zn : null,
    zl: p.zl,
  };
  const seq = solveStarSequence(inp);
  const dir = solveStarDirect(inp);
  const maxDiff = Math.max(
    ...seq.i.map((x, k) => abs(sub(x, dir.i[k]))),
    abs(sub(seq.uoo, dir.uoo)),
  );
  const ok = seq.i.every((x) => Number.isFinite(x.re) && Number.isFinite(x.im));
  const maxI = Math.max(...seq.i.map((x) => abs(x)));
  const names = ["a", "b", "c"];

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {LOAD_PRESETS.map((q) => (
            <Pill
              key={q.id}
              active={presetId === q.id}
              onClick={() => {
                setPresetId(q.id);
                setP(q.p);
                setVersion((v) => v + 1);
              }}
            >
              {q.label}
            </Pill>
          ))}
        </div>
        <div key={version} className="space-y-3">
          <ZInput name="Z_a" z={p.za} onChange={(z) => set({ za: z })} />
          <ZInput name="Z_b" z={p.zb} onChange={(z) => set({ zb: z })} />
          <ZInput name="Z_c" z={p.zc} onChange={(z) => set({ zc: z })} />
          <ZInput name="Z_L" z={p.zl} onChange={(z) => set({ zl: z })} />
          {p.neutral && (
            <ZInput name="Z_n" z={p.zn} onChange={(z) => set({ zn: z })} />
          )}
          <NumField
            label="$E$ de fase del generador"
            unit="V"
            value={p.e}
            onChange={(v) => set({ e: v })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill active={!p.neutral} onClick={() => set({ neutral: false })}>
            Sin neutro
          </Pill>
          <Pill active={p.neutral} onClick={() => set({ neutral: true })}>
            Con neutro Zₙ
          </Pill>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill
            active={p.order === "direct"}
            onClick={() => set({ order: "direct" })}
          >
            Secuencia directa (a-b-c)
          </Pill>
          <Pill
            active={p.order === "inverse"}
            onClick={() => set({ order: "inverse" })}
          >
            Secuencia inversa (a-c-b)
          </Pill>
        </div>
        <p className="text-xs text-muted">
          <Rich text="$Z_n=0$ es neutro rígido; «Sin neutro» es el circuito trifilar. $Z_L$ es la impedancia de cada conductor de línea." />
        </p>
      </div>
      <div className="space-y-4">
        <StarLoadDiagram neutral={p.neutral} />
        {ok ? (
          <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {seq.i.map((x, k) => (
                <Stat
                  key={k}
                  label={`$I_${names[k]}$`}
                  value={polarText(x, 3)}
                  hint="A"
                />
              ))}
              <Stat
                label="$I_n$"
                value={p.neutral ? polarText(seq.inn, 3) : "—"}
                hint={p.neutral ? "A, = 3·I_a0" : "no hay conductor de neutro"}
              />
              <Stat label="$U_{o'o}$" value={polarText(seq.uoo, 2)} hint="V" />
              <Stat
                label="$U_a, U_b, U_c$ (en la carga)"
                value={seq.u.map((x) => fmt(abs(x), 1)).join(" · ")}
                hint="V"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[0, 1, 2].map((k) => (
                <Stat
                  key={k}
                  label={`$I_{a${k}}$`}
                  value={polarText(seq.i012[k], 3)}
                  hint={k === 0 ? "homopolar" : k === 1 ? "directa" : "inversa"}
                />
              ))}
              <Stat
                label="$Z_{a0}$ (media)"
                value={polarText(seq.z.z0)}
                hint="Ω"
              />
              <Stat
                label="$Z_{a1}$ (cruzada)"
                value={polarText(seq.z.z1)}
                hint="Ω"
              />
              <Stat
                label="$Z_{a2}$ (cruzada)"
                value={polarText(seq.z.z2)}
                hint="Ω"
              />
            </div>
            <SequencePhasorPlot
              title="Corrientes de línea"
              ariaLabel="Fasores de las corrientes de línea"
              extent={maxI * 1.1}
              arrows={[
                ...seq.i.map((x, k) => ({
                  label: `I${names[k]}`,
                  re: x.re,
                  im: x.im,
                  color: PHASE_COLORS[k],
                })),
                ...(p.neutral
                  ? [
                      {
                        label: "In",
                        re: seq.inn.re,
                        im: seq.inn.im,
                        color: "var(--accent-2)",
                        dash: "4 3",
                      },
                    ]
                  : []),
              ]}
            />
            <p className="text-xs text-muted">
              <Rich
                text={`Las corrientes salen de las ecuaciones de secuencia del apunte (3 incógnitas $I_{a0}, I_{a1}, I_{a2}$). Resolviendo la red directamente en fases (Millman) la diferencia máxima es ${maxDiff.toExponential(1).replace(".", ",")}: son el mismo resultado.`}
              />
            </p>
          </>
        ) : (
          <p className="text-sm text-muted">
            Con estos datos el sistema no tiene solución (por ejemplo, una
            impedancia de fase nula sin neutro). Cambiá algún valor.
          </p>
        )}
      </div>
    </div>
  );
}

/** Simulator of symmetrical components: a triplet, and an unbalanced star load. */
export function SequenceComponentsSim() {
  const [tab, setTab] = useState<"triplet" | "load">("triplet");
  return (
    <Card>
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill active={tab === "triplet"} onClick={() => setTab("triplet")}>
          Terna
        </Pill>
        <Pill active={tab === "load"} onClick={() => setTab("load")}>
          Carga desequilibrada
        </Pill>
      </div>
      {tab === "triplet" ? <TripletTab /> : <LoadTab />}
    </Card>
  );
}
