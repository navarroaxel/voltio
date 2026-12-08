"use client";

import { useMemo, useState } from "react";
import { Tex, Rich } from "@/components/Tex";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { TwoPortBlackBox } from "@/components/diagrams/TwoPortBlackBox";
import { TwoPortPi, TwoPortT } from "@/components/diagrams/TwoPortCircuits";
import { fmt } from "@/lib/format";
import { abs, argDeg, c, polarDeg, type Complex } from "@/lib/complex";
import {
  PARAM_SETS,
  abcdFromTests,
  allSets,
  currentGain,
  det,
  imageImpedances,
  imageTheta,
  inputImpedance,
  isFiniteC,
  isFiniteMat,
  isReciprocal,
  isSymmetric,
  iterativeGamma,
  iterativeImpedances,
  piOf,
  rlcImpedance,
  tOf,
  voltageGain,
  yOfPi,
  zOfT,
  hasNegativeResistance,
  type Mat,
  type ParamSet,
} from "@/lib/twoport";

/* ---------------------------- formatting ---------------------------- */

/** Digits so that a value shows about 4 significant figures. */
function digits(x: number): number {
  if (!Number.isFinite(x) || x === 0) return 2;
  const mag = Math.floor(Math.log10(Math.abs(x)));
  return Math.min(6, Math.max(0, 3 - mag));
}

const num = (x: number) => fmt(x, digits(x));

function rect(z: Complex): string {
  if (!isFiniteC(z)) return "—";
  const m = Math.max(Math.abs(z.re), Math.abs(z.im));
  const d = digits(m);
  const sign = z.im < 0 ? "−" : "+";
  return `${fmt(z.re, d)} ${sign} j${fmt(Math.abs(z.im), d)}`;
}

function polar(z: Complex): string {
  if (!isFiniteC(z)) return "—";
  return `${num(abs(z))} ∠ ${fmt(argDeg(z), 1)}°`;
}

/* ------------------------------ labels ------------------------------ */

const SET_INFO: Record<
  ParamSet,
  { title: string; eq: string; names: string[]; unit: string[] }
> = {
  z: {
    title: "Impedancias de vacío z",
    eq: String.raw`\begin{bmatrix}V_1\\V_2\end{bmatrix}=\begin{bmatrix}z_{11}&z_{12}\\z_{21}&z_{22}\end{bmatrix}\begin{bmatrix}I_1\\I_2\end{bmatrix}`,
    names: ["z₁₁", "z₁₂", "z₂₁", "z₂₂"],
    unit: ["Ω", "Ω", "Ω", "Ω"],
  },
  y: {
    title: "Admitancias de cortocircuito y",
    eq: String.raw`\begin{bmatrix}I_1\\I_2\end{bmatrix}=\begin{bmatrix}y_{11}&y_{12}\\y_{21}&y_{22}\end{bmatrix}\begin{bmatrix}V_1\\V_2\end{bmatrix}`,
    names: ["y₁₁", "y₁₂", "y₂₁", "y₂₂"],
    unit: ["S", "S", "S", "S"],
  },
  h: {
    title: "Híbridos h",
    eq: String.raw`\begin{bmatrix}V_1\\I_2\end{bmatrix}=\begin{bmatrix}h_{11}&h_{12}\\h_{21}&h_{22}\end{bmatrix}\begin{bmatrix}I_1\\V_2\end{bmatrix}`,
    names: ["h₁₁", "h₁₂", "h₂₁", "h₂₂"],
    unit: ["Ω", "", "", "S"],
  },
  g: {
    title: "Híbridos inversos g",
    eq: String.raw`\begin{bmatrix}I_1\\V_2\end{bmatrix}=\begin{bmatrix}g_{11}&g_{12}\\g_{21}&g_{22}\end{bmatrix}\begin{bmatrix}V_1\\I_2\end{bmatrix}`,
    names: ["g₁₁", "g₁₂", "g₂₁", "g₂₂"],
    unit: ["S", "", "", "Ω"],
  },
  abcd: {
    title: "Constantes generales ABCD",
    eq: String.raw`\begin{bmatrix}V_1\\I_1\end{bmatrix}=\begin{bmatrix}A&B\\C&D\end{bmatrix}\begin{bmatrix}V_2\\-I_2\end{bmatrix}`,
    names: ["A", "B", "C", "D"],
    unit: ["", "Ω", "S", ""],
  },
  inv: {
    title: "ABCD inversos",
    eq: String.raw`\begin{bmatrix}V_2\\I_2\end{bmatrix}=\begin{bmatrix}A'&B'\\C'&D'\end{bmatrix}\begin{bmatrix}V_1\\-I_1\end{bmatrix}`,
    names: ["A′", "B′", "C′", "D′"],
    unit: ["", "Ω", "S", ""],
  },
};

const Badge = ({ ok, children }: { ok: boolean | null; children: string }) => (
  <span
    className={`rounded-full border px-2 py-0.5 text-xs ${
      ok === null
        ? "border-border text-muted"
        : ok
          ? "border-accent-3 text-accent-3"
          : "border-accent-2 text-accent-2"
    }`}
  >
    {children}
    {ok === null ? " —" : ok ? " ✓" : " ✗"}
  </span>
);

function MatrixCard({ set, m }: { set: ParamSet; m: Mat }) {
  const info = SET_INFO[set];
  const cells = [m[0][0], m[0][1], m[1][0], m[1][1]];
  const exists = isFiniteMat(m);
  return (
    <Card title={info.title}>
      <div className="mb-3 overflow-x-auto text-sm">
        <Tex tex={info.eq} block />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {cells.map((z, i) => (
          <div
            key={i}
            className="min-w-0 rounded-lg border border-border px-3 py-2"
          >
            <div className="text-xs text-muted">
              {info.names[i]}
              {info.unit[i] ? ` (${info.unit[i]})` : ""}
            </div>
            <div className="font-mono text-sm break-words tabular-nums">
              {rect(z)}
            </div>
            <div className="font-mono text-xs break-words text-muted tabular-nums">
              {polar(z)}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge ok={isReciprocal(m, set)}>recíproco</Badge>
        <Badge ok={isSymmetric(m, set)}>simétrico</Badge>
      </div>
      {!exists && (
        <p className="mt-2 text-sm text-muted">
          Este juego de parámetros no existe para este cuadripolo (la matriz que
          habría que invertir es singular).
        </p>
      )}
    </Card>
  );
}

/* ------------------------------ results ------------------------------ */

function Results({ base, from }: { base: Mat; from: ParamSet }) {
  const [zl, setZl] = useState({ r: 7, x: 0 });
  const sets = useMemo(() => allSets(base, from), [base, from]);
  const abcd = sets.abcd;
  const reciprocal =
    isReciprocal(sets.z, "z") ??
    isReciprocal(sets.y, "y") ??
    isReciprocal(sets.abcd, "abcd");
  const symmetric = isSymmetric(sets.abcd, "abcd");
  const Z = c(zl.r, zl.x);
  const zin = inputImpedance(abcd, Z);
  const gain = voltageGain(abcd, Z);
  const igain = currentGain(abcd, Z);
  const t = tOf(base, from);
  const pi = piOf(base, from);
  const showEq = reciprocal === true;
  const delta = det(abcd);
  const iter = iterativeImpedances(abcd);
  const gamma = iterativeGamma(abcd);
  const img = imageImpedances(abcd);
  const theta = imageTheta(abcd);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat
          label="$\Delta=AD-BC$"
          value={rect(delta)}
          hint={isFiniteC(delta) ? polar(delta) : "ABCD no existe"}
        />
        <Stat
          label="Recíproco"
          value={reciprocal === null ? "—" : reciprocal ? "sí" : "no"}
          hint="$\Delta=1$, $z_{12}=z_{21}$, $y_{12}=y_{21}$"
        />
        <Stat
          label="Simétrico"
          value={symmetric === null ? "—" : symmetric ? "sí" : "no"}
          hint="$A=D$, $z_{11}=z_{22}$"
        />
        <Stat
          label="$\det z$"
          value={rect(det(sets.z))}
          hint={isFiniteMat(sets.z) ? polar(det(sets.z)) : "z no existe"}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {PARAM_SETS.map((s) => (
          <MatrixCard key={s} set={s} m={sets[s]} />
        ))}
      </div>

      <Card title="Con una carga en el puerto 2">
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <NumField
            label="$R_L$"
            unit="Ω"
            value={zl.r}
            onChange={(r) => setZl((p) => ({ ...p, r }))}
          />
          <NumField
            label="$X_L$"
            unit="Ω"
            value={zl.x}
            onChange={(x) => setZl((p) => ({ ...p, x }))}
          />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Stat
            label="$Z_{in}=\dfrac{AZ_L+B}{CZ_L+D}$"
            value={rect(zin)}
            hint={polar(zin)}
          />
          <Stat
            label="$V_2/V_1=\dfrac{Z_L}{AZ_L+B}$"
            value={rect(gain)}
            hint={polar(gain)}
          />
          <Stat
            label="$-I_2/I_1=\dfrac{1}{CZ_L+D}$"
            value={rect(igain)}
            hint={polar(igain)}
          />
        </div>
      </Card>

      <Card title="Equivalentes T y π">
        {showEq ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm text-muted">
                <Rich text="T: $Z_1=z_{11}-z_{21}$, $Z_2=z_{22}-z_{21}$, $Z_3=z_{21}$" />
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Stat label="$Z_1$" value={rect(t.Z1)} hint={polar(t.Z1)} />
                <Stat label="$Z_2$" value={rect(t.Z2)} hint={polar(t.Z2)} />
                <Stat label="$Z_3$" value={rect(t.Z3)} hint={polar(t.Z3)} />
              </div>
              {hasNegativeResistance(t.Z1, t.Z2, t.Z3) && (
                <p className="text-sm text-accent-2">
                  Alguna rama tiene resistencia negativa: el T es un equivalente
                  matemático que no se puede armar con elementos pasivos.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted">
                <Rich text="π: $Y_a=y_{11}+y_{21}$, $Y_b=y_{22}+y_{21}$, $Y_c=-y_{21}$" />
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Stat
                  label="$Y_a$ (S)"
                  value={rect(pi.Ya)}
                  hint={polar(pi.Ya)}
                />
                <Stat
                  label="$Y_b$ (S)"
                  value={rect(pi.Yb)}
                  hint={polar(pi.Yb)}
                />
                <Stat
                  label="$Y_c$ (S)"
                  value={rect(pi.Yc)}
                  hint={polar(pi.Yc)}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Los equivalentes T y π existen solo para cuadripolos recíprocos (y
            con z o y finitos): con tres parámetros independientes alcanza un T,
            con cuatro no.
          </p>
        )}
      </Card>

      <Card title="Impedancias iterativas e imagen">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat
            label="$Z_{k1}$"
            value={rect(iter.Zk1)}
            hint={polar(iter.Zk1)}
          />
          <Stat
            label="$Z_{k2}$"
            value={rect(iter.Zk2)}
            hint={polar(iter.Zk2)}
          />
          <Stat label="$Z_{I1}$" value={rect(img.ZI1)} hint={polar(img.ZI1)} />
          <Stat label="$Z_{I2}$" value={rect(img.ZI2)} hint={polar(img.ZI2)} />
          <Stat label="$\Gamma$ (Np)" value={rect(gamma)} hint={polar(gamma)} />
          <Stat label="$\theta$ (Np)" value={rect(theta)} hint={polar(theta)} />
        </div>
        <p className="mt-2 text-xs text-muted">
          <Rich text="$\Gamma$ y $\theta$ son logaritmos naturales: la parte real está en nepers y la imaginaria en radianes. Para un cuadripolo pasivo se toma la raíz con parte real positiva." />
        </p>
      </Card>
    </div>
  );
}

/* ------------------------------ tab 1 ------------------------------ */

type Kind = "T" | "pi";
type Mode = "rx" | "rlc";

interface RX {
  r: number;
  x: number;
}
interface RLC {
  r: number;
  l: number; // mH
  c: number; // µF
}

const DEFAULT_RX: RX[] = [
  { r: 1, x: 0 },
  { r: 10, x: 0 },
  { r: 3, x: 0 },
];
const DEFAULT_RLC: RLC[] = [
  { r: 10, l: 10, c: 0 },
  { r: 10, l: 10, c: 0 },
  { r: 5, l: 0, c: 100 },
];

function CircuitTab() {
  const [kind, setKind] = useState<Kind>("T");
  const [mode, setMode] = useState<Mode>("rx");
  const [rx, setRx] = useState<RX[]>(DEFAULT_RX);
  const [rlc, setRlc] = useState<RLC[]>(DEFAULT_RLC);
  const [f, setF] = useState(50);

  const names =
    kind === "T"
      ? ["Z_1 (serie, entrada)", "Z_2 (serie, salida)", "Z_3 (rama central)"]
      : ["Z_a (paralelo, entrada)", "Z_b (paralelo, salida)", "Z_c (serie)"];

  const Zs: Complex[] = useMemo(() => {
    const w = 2 * Math.PI * f;
    return mode === "rx"
      ? rx.map((b) => c(b.r, b.x))
      : rlc.map((b) => rlcImpedance(b.r, b.l * 1e-3, b.c * 1e-6, w));
  }, [mode, rx, rlc, f]);

  const { base, from } = useMemo(() => {
    if (kind === "T") {
      return {
        base: zOfT({ Z1: Zs[0], Z2: Zs[1], Z3: Zs[2] }),
        from: "z" as ParamSet,
      };
    }
    return {
      base: yOfPi({
        Ya: admittance(Zs[0]),
        Yb: admittance(Zs[1]),
        Yc: admittance(Zs[2]),
      }),
      from: "y" as ParamSet,
    };
  }, [kind, Zs]);

  return (
    <div className="space-y-4">
      <Card title="Circuito">
        <div className="flex flex-wrap gap-2">
          <Pill active={kind === "T"} onClick={() => setKind("T")}>
            Circuito T
          </Pill>
          <Pill active={kind === "pi"} onClick={() => setKind("pi")}>
            Circuito π
          </Pill>
          <span className="mx-1 hidden w-px bg-border sm:block" />
          <Pill active={mode === "rx"} onClick={() => setMode("rx")}>
            R + jX
          </Pill>
          <Pill active={mode === "rlc"} onClick={() => setMode("rlc")}>
            R, L, C a una frecuencia
          </Pill>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="space-y-4">
            {names.map((n, i) => (
              <div key={`${kind}-${mode}-${i}`}>
                <div className="mb-1 text-sm font-medium">
                  <Rich
                    text={`$${n.split(" ")[0]}$ ${n.slice(n.indexOf(" "))}`}
                  />
                  {mode === "rlc" && (
                    <span className="ml-2 font-mono text-xs text-muted">
                      = {rect(Zs[i])} Ω
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {mode === "rx" ? (
                    <>
                      <NumField
                        label="$R$"
                        unit="Ω"
                        value={rx[i].r}
                        onChange={(r) =>
                          setRx((p) =>
                            p.map((b, j) => (j === i ? { ...b, r } : b)),
                          )
                        }
                      />
                      <NumField
                        label="$X$"
                        unit="Ω"
                        value={rx[i].x}
                        onChange={(x) =>
                          setRx((p) =>
                            p.map((b, j) => (j === i ? { ...b, x } : b)),
                          )
                        }
                      />
                    </>
                  ) : (
                    <>
                      <NumField
                        label="$R$"
                        unit="Ω"
                        value={rlc[i].r}
                        onChange={(r) =>
                          setRlc((p) =>
                            p.map((b, j) => (j === i ? { ...b, r } : b)),
                          )
                        }
                      />
                      <NumField
                        label="$L$"
                        unit="mH"
                        value={rlc[i].l}
                        onChange={(l) =>
                          setRlc((p) =>
                            p.map((b, j) => (j === i ? { ...b, l } : b)),
                          )
                        }
                      />
                      <NumField
                        label="$C$ (0 = sin capacitor)"
                        unit="µF"
                        value={rlc[i].c}
                        onChange={(cc) =>
                          setRlc((p) =>
                            p.map((b, j) => (j === i ? { ...b, c: cc } : b)),
                          )
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
            {mode === "rlc" && (
              <div className="max-w-[12rem]">
                <NumField label="$f$" unit="Hz" value={f} onChange={setF} />
              </div>
            )}
          </div>
          <div>
            {kind === "T" ? (
              <TwoPortT caption="T: Z₁ y Z₂ en serie, Z₃ en la rama central." />
            ) : (
              <TwoPortPi
                labels={{ ya: "Zₐ", yb: "Z_b", yc: "Z_c" }}
                caption="π: Zₐ y Z_b en paralelo, Z_c en serie."
              />
            )}
          </div>
        </div>
        {mode === "rlc" && (
          <p className="mt-3 text-xs text-muted">
            Cada rama es un R, L, C en serie:{" "}
            <Rich text="$Z=R+j(\omega L-1/\omega C)$" />.
          </p>
        )}
      </Card>
      <Results base={base} from={from} />
    </div>
  );
}

/** 1/Z with a zero impedance (a short branch) giving a non-finite admittance. */
function admittance(z: Complex): Complex {
  const d = z.re * z.re + z.im * z.im;
  return d === 0 ? c(NaN, NaN) : c(z.re / d, -z.im / d);
}

/* ------------------------------ tab 2 ------------------------------ */

type Ph = { mag: number; ang: number };
interface Tests {
  V1o: Ph;
  I1o: Ph;
  V2o: Ph;
  V1s: Ph;
  I1s: Ph;
  I2s: Ph;
}

const PRESETS: { id: string; label: string; tests: Tests; note: string }[] = [
  {
    id: "final",
    label: "Final 22/07/2024",
    note: "Medición con fasores en valor pico (las funciones son cosenos): el cuadripolo no es recíproco.",
    tests: {
      V1o: { mag: 150, ang: 0 },
      I1o: { mag: 25, ang: -45 },
      V2o: { mag: 100, ang: 15 },
      V1s: { mag: 30, ang: 0 },
      I1s: { mag: 1.5, ang: 30 },
      I2s: { mag: 0.25, ang: 150 },
    },
  },
  {
    id: "t",
    label: "T de 1, 3 y 10 Ω",
    note: "Ensayos de un T resistivo (Z₁=1, Z₃=3, Z₂=10 Ω): da A=4/3, B=43/3 Ω, C=1/3 S, D=13/3 y ΔABCD=1.",
    tests: {
      V1o: { mag: 4, ang: 0 },
      I1o: { mag: 1, ang: 0 },
      V2o: { mag: 3, ang: 0 },
      V1s: { mag: 43, ang: 0 },
      I1s: { mag: 13, ang: 0 },
      I2s: { mag: 3, ang: 180 },
    },
  },
];

const ph = (p: Ph): Complex => polarDeg(p.mag, p.ang);

function PhasorField({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: Ph;
  onChange: (p: Ph) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <NumField
        label={`$|${label}|$`}
        unit={unit}
        value={value.mag}
        onChange={(mag) => onChange({ ...value, mag })}
      />
      <NumField
        label={`$\\angle ${label}$`}
        unit="°"
        value={value.ang}
        onChange={(ang) => onChange({ ...value, ang })}
      />
    </div>
  );
}

function MeasurementsTab() {
  const [presetId, setPresetId] = useState("final");
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const [t, setT] = useState<Tests>(preset.tests);

  const pick = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(id);
    setT(p.tests);
  };
  const set = (k: keyof Tests) => (p: Ph) =>
    setT((prev) => ({ ...prev, [k]: p }));

  const abcd = useMemo(
    () =>
      abcdFromTests(
        { V1: ph(t.V1o), I1: ph(t.I1o), V2: ph(t.V2o) },
        { V1: ph(t.V1s), I1: ph(t.I1s), I2: ph(t.I2s) },
      ),
    [t],
  );

  return (
    <div className="space-y-4">
      <Card title="Ensayos en vacío y en cortocircuito">
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Pill
              key={p.id}
              active={presetId === p.id}
              onClick={() => pick(p.id)}
            >
              {p.label}
            </Pill>
          ))}
        </div>
        <p className="mb-4 text-sm text-muted">{preset.note}</p>
        <div className="grid gap-6 lg:grid-cols-2" key={presetId}>
          <div className="space-y-3">
            <h3 className="font-medium">
              <Rich text="Puerto 2 en vacío ($I_2=0$)" />
            </h3>
            <PhasorField
              label="V_1"
              unit="V"
              value={t.V1o}
              onChange={set("V1o")}
            />
            <PhasorField
              label="I_1"
              unit="A"
              value={t.I1o}
              onChange={set("I1o")}
            />
            <PhasorField
              label="V_2"
              unit="V"
              value={t.V2o}
              onChange={set("V2o")}
            />
            <p className="text-xs text-muted">
              <Rich text="$A=V_1/V_2$, $C=I_1/V_2$" />
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="font-medium">
              <Rich text="Puerto 2 en cortocircuito ($V_2=0$)" />
            </h3>
            <PhasorField
              label="V_1"
              unit="V"
              value={t.V1s}
              onChange={set("V1s")}
            />
            <PhasorField
              label="I_1"
              unit="A"
              value={t.I1s}
              onChange={set("I1s")}
            />
            <PhasorField
              label="I_2"
              unit="A"
              value={t.I2s}
              onChange={set("I2s")}
            />
            <p className="text-xs text-muted">
              <Rich text="$B=-V_1/I_2$, $D=-I_1/I_2$ ($I_2$ entra al cuadripolo)" />
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="max-w-sm">
            <TwoPortBlackBox port2="open" />
          </div>
          <div className="max-w-sm">
            <TwoPortBlackBox port2="short" />
          </div>
        </div>
      </Card>
      <Results base={abcd} from="abcd" />
    </div>
  );
}

/* ------------------------------ root ------------------------------ */

export function TwoPortSim() {
  const [tab, setTab] = useState<"circuit" | "tests">("circuit");
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Pill active={tab === "circuit"} onClick={() => setTab("circuit")}>
          Circuito
        </Pill>
        <Pill active={tab === "tests"} onClick={() => setTab("tests")}>
          Mediciones
        </Pill>
      </div>
      {tab === "circuit" ? <CircuitTab /> : <MeasurementsTab />}
    </div>
  );
}
