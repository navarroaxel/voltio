"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { FaultNetworkDiagram } from "@/components/diagrams/SequenceNetworks";
import { polarText, ZInput } from "@/components/simulators/sequence-ui";
import { abs, add, c, div, type Complex } from "@/lib/complex";
import { fmt } from "@/lib/format";
import { solveFault, type FaultType } from "@/lib/sequence";

const TYPES: { id: FaultType; label: string; short: string }[] = [
  { id: "slg", label: "Monofásica a tierra", short: "Monofásica" },
  { id: "ll", label: "Bifásica aislada", short: "Bifásica aislada" },
  { id: "llg", label: "Bifásica a tierra", short: "Bifásica a tierra" },
  { id: "open", label: "Pérdida de una fase", short: "Pérdida de fase" },
];

interface Params {
  eKv: number;
  z1: Complex;
  z2: Complex;
  z0: Complex;
  zn: Complex;
  zf: Complex;
}

const DEFAULT: Params = {
  eKv: 7.62,
  z1: c(0, 4),
  z2: c(0, 4),
  z0: c(0, 10),
  zn: c(0, 0),
  zf: c(0, 0),
};

const finite = (z: Complex) => Number.isFinite(z.re) && Number.isFinite(z.im);

/** Asymmetric faults on a network given by its Thevenin sequence impedances. */
export function FaultsSim() {
  const [type, setType] = useState<FaultType>("slg");
  const [p, setP] = useState<Params>(DEFAULT);
  const set = (patch: Partial<Params>) => setP((q) => ({ ...q, ...patch }));

  const base = {
    e: c(p.eKv * 1000, 0),
    z1: p.z1,
    z2: p.z2,
    z0: p.z0,
    zn: p.zn,
    zf: p.zf,
  };
  const res = solveFault(type, base);
  const ok = [...res.i, ...res.u].every(finite);
  const all = TYPES.map((t) => {
    const r = solveFault(t.id, base);
    return { ...t, max: Math.max(...r.i.map((x) => abs(x))), ground: r.iFault };
  });
  const three = div(base.e, add(p.z1, p.zf));
  const barMax = Math.max(...all.map((a) => a.max), abs(three));
  const names = ["a", "b", "c"];
  const kv = (z: Complex) => polarText({ re: z.re / 1000, im: z.im / 1000 }, 3);

  return (
    <Card>
      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <Pill key={t.id} active={type === t.id} onClick={() => setType(t.id)}>
            {t.label}
          </Pill>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-3">
          <NumField
            label="$E$ de fase (prefalla)"
            unit="kV"
            value={p.eKv}
            onChange={(v) => set({ eKv: v })}
          />
          <ZInput name="Z_1" z={p.z1} onChange={(z) => set({ z1: z })} />
          <ZInput name="Z_2" z={p.z2} onChange={(z) => set({ z2: z })} />
          <ZInput name="Z_0" z={p.z0} onChange={(z) => set({ z0: z })} />
          <ZInput name="Z_n" z={p.zn} onChange={(z) => set({ zn: z })} />
          <ZInput name="Z_f" z={p.zf} onChange={(z) => set({ zf: z })} />
          <p className="text-xs text-muted">
            <Rich text="$Z_1$, $Z_2$, $Z_0$ son las impedancias de Thevenin de secuencia vistas desde la falla. Falla en la fase $a$ (monofásica) o entre $b$ y $c$ (bifásicas). $Z_n$ es la impedancia del neutro a tierra: sólo entra en la red homopolar, multiplicada por 3. $Z_f$ es la impedancia de falla: de fase a tierra (monofásica), entre fases (bifásica aislada) o común a tierra (bifásica a tierra)." />
          </p>
        </div>
        <div className="space-y-4">
          <FaultNetworkDiagram type={type} />
          {ok ? (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[0, 1, 2].map((k) => (
                  <Stat
                    key={k}
                    label={`$I_{a${k}}$`}
                    value={polarText(res.i012[k], 1)}
                    hint="A"
                  />
                ))}
                {res.i.map((x, k) => (
                  <Stat
                    key={k}
                    label={`$I_${names[k]}$`}
                    value={polarText(x, 1)}
                    hint="A"
                  />
                ))}
                {res.u.map((x, k) => (
                  <Stat
                    key={k}
                    label={`$U_${names[k]}$ en la falla`}
                    value={kv(x)}
                    hint="kV"
                  />
                ))}
              </div>
              <Stat
                label={
                  type === "slg"
                    ? "$I_f = I_a = 3I_{a0}$"
                    : type === "llg"
                      ? "$I_f$ a tierra $=3I_{a0}$"
                      : "$I_f=|I_b|=\\sqrt{3}\\,|I_{a1}|$"
                }
                value={`${fmt(abs(res.iFault), 1)} A`}
                hint={
                  type === "slg" || type === "llg"
                    ? "corriente que vuelve por tierra"
                    : "corriente de las fases comprometidas"
                }
              />
              <div>
                <p className="mb-2 text-sm font-medium">
                  Corriente máxima de fase según el tipo (mismos datos)
                </p>
                <ul className="space-y-1.5">
                  {[
                    ...all.map((a) => ({
                      id: a.id as string,
                      label: a.short,
                      v: a.max,
                    })),
                    {
                      id: "3ph",
                      label: "Trifásica (referencia)",
                      v: abs(three),
                    },
                  ].map((a) => (
                    <li key={a.id} className="flex items-center gap-2 text-sm">
                      <span className="w-36 shrink-0 text-muted">
                        {a.label}
                      </span>
                      <span className="h-3 flex-1 rounded bg-border">
                        <span
                          className={`block h-3 rounded ${
                            a.id === type
                              ? "bg-accent"
                              : a.id === "3ph"
                                ? "bg-muted"
                                : "bg-accent/40"
                          }`}
                          style={{
                            width: `${Number.isFinite(a.v) && barMax > 0 ? Math.min(100, (a.v / barMax) * 100) : 0}%`,
                          }}
                        />
                      </span>
                      <span className="w-20 shrink-0 text-right font-mono tabular-nums">
                        {fmt(a.v, 0)} A
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">
              Con estos datos la corriente no está definida (por ejemplo, las
              impedancias suman cero). Cambiá algún valor.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
