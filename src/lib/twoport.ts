/**
 * Two-port (cuadripolo) engine: 2×2 complex matrices, the six parameter sets,
 * exact conversions, reciprocity and symmetry checks, T and π equivalents,
 * interconnections, parameters from open/short-circuit tests, and iterative
 * and image impedances.
 *
 * Convention of the course (Sistemas Lineales II, unidad 9): V1, I1 at port 1
 * and V2, I2 at port 2, with BOTH currents entering the box. The general
 * constants are defined with I2 reversed, so they can be chained:
 *   V1 = A V2 − B I2,   I1 = C V2 − D I2.
 *
 * Singular conversions (a set that does not exist, e.g. the z of an ideal
 * transformer) return a matrix full of NaN, which the UI shows as «—».
 */
import {
  ONE,
  ZERO,
  abs,
  add,
  arg,
  c,
  div,
  mul,
  neg,
  sub,
  type Complex,
} from "@/lib/complex";

/** 2×2 complex matrix, row-major: [[m11, m12], [m21, m22]]. */
export type Mat = [[Complex, Complex], [Complex, Complex]];

export type ParamSet = "z" | "y" | "h" | "g" | "abcd" | "inv";

export const PARAM_SETS: ParamSet[] = ["z", "y", "h", "g", "abcd", "inv"];

const NAN_C: Complex = { re: NaN, im: NaN };
export const NAN_MAT: Mat = [
  [NAN_C, NAN_C],
  [NAN_C, NAN_C],
];

export const mat = (a: Complex, b: Complex, cc: Complex, d: Complex): Mat => [
  [a, b],
  [cc, d],
];

/** Real-valued matrix shortcut (tests, examples). */
export const matR = (a: number, b: number, cc: number, d: number): Mat =>
  mat(c(a), c(b), c(cc), c(d));

export const isFiniteC = (x: Complex): boolean =>
  Number.isFinite(x.re) && Number.isFinite(x.im);
export const isFiniteMat = (m: Mat): boolean =>
  m.every((row) => row.every(isFiniteC));

export const det = (m: Mat): Complex =>
  sub(mul(m[0][0], m[1][1]), mul(m[0][1], m[1][0]));

export const matMul = (a: Mat, b: Mat): Mat => [
  [
    add(mul(a[0][0], b[0][0]), mul(a[0][1], b[1][0])),
    add(mul(a[0][0], b[0][1]), mul(a[0][1], b[1][1])),
  ],
  [
    add(mul(a[1][0], b[0][0]), mul(a[1][1], b[1][0])),
    add(mul(a[1][0], b[0][1]), mul(a[1][1], b[1][1])),
  ],
];

export const matAdd = (a: Mat, b: Mat): Mat => [
  [add(a[0][0], b[0][0]), add(a[0][1], b[0][1])],
  [add(a[1][0], b[1][0]), add(a[1][1], b[1][1])],
];

/** True when the determinant vanishes relative to the size of the terms. */
function isSingular(m: Mat): boolean {
  if (!isFiniteMat(m)) return true;
  const scale = abs(mul(m[0][0], m[1][1])) + abs(mul(m[0][1], m[1][0]));
  return abs(det(m)) <= 1e-12 * scale;
}

/** Matrix inverse; a singular or non-finite matrix gives NaN entries. */
export function matInv(m: Mat): Mat {
  if (isSingular(m)) return NAN_MAT;
  const d = det(m);
  return [
    [div(m[1][1], d), neg(div(m[0][1], d))],
    [neg(div(m[1][0], d)), div(m[0][0], d)],
  ];
}

/* ------------------------------------------------------------------ */
/* Conversions                                                          */
/* ------------------------------------------------------------------ */

/** Variable indexes: V1, I1, V2, I2. */
const V1 = 0;
const I1 = 1;
const V2 = 2;
const I2 = 3;

interface Ref {
  idx: number;
  sign: 1 | -1;
}
const r = (idx: number, sign: 1 | -1 = 1): Ref => ({ idx, sign });

/** Which terminal variables are the "outputs" and "inputs" of each set. */
const LAYOUT: Record<ParamSet, { out: [Ref, Ref]; inp: [Ref, Ref] }> = {
  z: { out: [r(V1), r(V2)], inp: [r(I1), r(I2)] },
  y: { out: [r(I1), r(I2)], inp: [r(V1), r(V2)] },
  h: { out: [r(V1), r(I2)], inp: [r(I1), r(V2)] },
  g: { out: [r(I1), r(V2)], inp: [r(V1), r(I2)] },
  // V1 = A V2 − B I2 , I1 = C V2 − D I2
  abcd: { out: [r(V1), r(I1)], inp: [r(V2), r(I2, -1)] },
  // V2 = A' V1 − B' I1 , I2 = C' V1 − D' I1 (the matrix is the inverse of
  // abcd up to the determinant): [V2; I2] = M [V1; −I1]
  inv: { out: [r(V2), r(I2)], inp: [r(V1), r(I1, -1)] },
};

/**
 * Converts between any two sets. Every set is a linear relation out = M·in
 * between the four terminal variables; the relation is written as a 2×4
 * system and solved for the target's outputs, so no intermediate set (which
 * may not exist) is needed. A set that does not exist gives NaN entries.
 */
export function convert(m: Mat, from: ParamSet, to: ParamSet): Mat {
  if (!isFiniteMat(m)) return NAN_MAT;
  if (from === to) return m;
  const f = LAYOUT[from];
  const t = LAYOUT[to];
  // R · x = 0, R is 2×4 over (V1, I1, V2, I2)
  const R: Complex[][] = [
    [ZERO, ZERO, ZERO, ZERO],
    [ZERO, ZERO, ZERO, ZERO],
  ];
  for (let k = 0; k < 2; k++) {
    const o = f.out[k];
    R[k][o.idx] = add(R[k][o.idx], c(o.sign));
    for (let l = 0; l < 2; l++) {
      const i = f.inp[l];
      R[k][i.idx] = sub(R[k][i.idx], mul(m[k][l], c(i.sign)));
    }
  }
  const col = (ref: Ref, k: number) => mul(R[k][ref.idx], c(ref.sign));
  const Co: Mat = mat(
    col(t.out[0], 0),
    col(t.out[1], 0),
    col(t.out[0], 1),
    col(t.out[1], 1),
  );
  const Ci: Mat = mat(
    col(t.inp[0], 0),
    col(t.inp[1], 0),
    col(t.inp[0], 1),
    col(t.inp[1], 1),
  );
  const res = matMul(matInv(Co), Ci);
  return [
    [neg(res[0][0]), neg(res[0][1])],
    [neg(res[1][0]), neg(res[1][1])],
  ];
}

/** All six sets from one of them. */
export function allSets(m: Mat, from: ParamSet): Record<ParamSet, Mat> {
  const out = {} as Record<ParamSet, Mat>;
  for (const s of PARAM_SETS) out[s] = convert(m, from, s);
  return out;
}

/* ------------------------------------------------------------------ */
/* Reciprocity and symmetry                                             */
/* ------------------------------------------------------------------ */

const near = (a: Complex, b: Complex, tol = 1e-9): boolean =>
  isFiniteC(a) &&
  isFiniteC(b) &&
  abs(sub(a, b)) <= tol * Math.max(1, abs(a), abs(b));

/**
 * Reciprocity in each set: z12=z21, y12=y21, h12=−h21, g12=−g21,
 * AD−BC=1 (also for the inverse set). `null` when the set does not exist.
 */
export function isReciprocal(
  m: Mat,
  set: ParamSet,
  tol = 1e-9,
): boolean | null {
  if (!isFiniteMat(m)) return null;
  switch (set) {
    case "z":
    case "y":
      return near(m[0][1], m[1][0], tol);
    case "h":
    case "g":
      return near(m[0][1], neg(m[1][0]), tol);
    case "abcd":
    case "inv":
      return near(det(m), ONE, tol);
  }
}

/**
 * Symmetry (ports interchangeable) of a reciprocal two-port: z11=z22,
 * y11=y22, A=D, and for h and g the determinant equals 1 (h11=g22…).
 * `null` when the set does not exist; false when not reciprocal.
 */
export function isSymmetric(m: Mat, set: ParamSet, tol = 1e-9): boolean | null {
  const rec = isReciprocal(m, set, tol);
  if (rec === null) return null;
  if (!rec) return false;
  switch (set) {
    case "z":
    case "y":
    case "abcd":
    case "inv":
      return near(m[0][0], m[1][1], tol);
    case "h":
    case "g":
      return near(det(m), ONE, tol);
  }
}

/* ------------------------------------------------------------------ */
/* T and π                                                              */
/* ------------------------------------------------------------------ */

export interface TBranches {
  Z1: Complex;
  Z2: Complex;
  Z3: Complex;
}
export interface PiBranches {
  Ya: Complex;
  Yb: Complex;
  Yc: Complex;
}

/** z parameters of a T: series Z1 (port 1), series Z2 (port 2), shunt Z3. */
export const zOfT = ({ Z1, Z2, Z3 }: TBranches): Mat =>
  mat(add(Z1, Z3), Z3, Z3, add(Z2, Z3));

/** y parameters of a π: shunt Ya (port 1), shunt Yb (port 2), series Yc. */
export const yOfPi = ({ Ya, Yb, Yc }: PiBranches): Mat =>
  mat(add(Ya, Yc), neg(Yc), neg(Yc), add(Yb, Yc));

/** T equivalent of a reciprocal two-port given by its z: Z1=z11−z21, … */
export const tFromZ = (z: Mat): TBranches => ({
  Z1: sub(z[0][0], z[1][0]),
  Z2: sub(z[1][1], z[1][0]),
  Z3: z[1][0],
});

/** π equivalent of a reciprocal two-port given by its y: Ya=y11+y21, … */
export const piFromY = (y: Mat): PiBranches => ({
  Ya: add(y[0][0], y[1][0]),
  Yb: add(y[1][1], y[1][0]),
  Yc: neg(y[1][0]),
});

/** T equivalent from the parameters in any set (NaN when z does not exist). */
export const tOf = (m: Mat, set: ParamSet): TBranches =>
  tFromZ(convert(m, set, "z"));
/** π equivalent from the parameters in any set (NaN when y does not exist). */
export const piOf = (m: Mat, set: ParamSet): PiBranches =>
  piFromY(convert(m, set, "y"));

/** Branch impedances of a π (Za=1/Ya …); an open branch (Y=0) is Infinity. */
export const piImpedances = (p: PiBranches) => ({
  Za: div(ONE, p.Ya),
  Zb: div(ONE, p.Yb),
  Zc: div(ONE, p.Yc),
});

/** ABCD of a T from its branches. */
export const abcdOfT = (t: TBranches): Mat => convert(zOfT(t), "z", "abcd");
/** ABCD of a π from its branches. */
export const abcdOfPi = (p: PiBranches): Mat => convert(yOfPi(p), "y", "abcd");

/** A branch is realizable with passive R, L, C when R ≥ 0 (for impedances). */
export const hasNegativeResistance = (...zs: Complex[]): boolean =>
  zs.some((z) => isFiniteC(z) && z.re < -1e-12);

/* ------------------------------------------------------------------ */
/* Interconnections                                                     */
/* ------------------------------------------------------------------ */

/** Cascade: product of the ABCD matrices, in signal order. */
export const cascade = (...abcds: Mat[]): Mat =>
  abcds.reduce((p, m) => matMul(p, m));
/** Parallel connection: the y matrices add. */
export const parallel = (...ys: Mat[]): Mat =>
  ys.reduce((s, m) => matAdd(s, m));
/** Series connection: the z matrices add. */
export const series = (...zs: Mat[]): Mat => zs.reduce((s, m) => matAdd(s, m));

/* ------------------------------------------------------------------ */
/* Measurements                                                         */
/* ------------------------------------------------------------------ */

export interface OpenTest {
  V1: Complex;
  I1: Complex;
  V2: Complex;
}
export interface ShortTest {
  V1: Complex;
  I1: Complex;
  I2: Complex;
}

/**
 * ABCD from the two tests, with the course's convention (I2 entering):
 * port 2 open → A=V1/V2, C=I1/V2; port 2 shorted → B=−V1/I2, D=−I1/I2.
 */
export function abcdFromTests(open: OpenTest, short: ShortTest): Mat {
  return mat(
    div(open.V1, open.V2),
    neg(div(short.V1, short.I2)),
    div(open.I1, open.V2),
    neg(div(short.I1, short.I2)),
  );
}

/* ------------------------------------------------------------------ */
/* Loaded two-port                                                      */
/* ------------------------------------------------------------------ */

/** Zin = V1/I1 = (A ZL + B)/(C ZL + D); ZL = Infinity (open) gives A/C. */
export function inputImpedance(abcd: Mat, zl: Complex): Complex {
  const [[A, B], [C, D]] = abcd;
  if (!isFiniteC(zl)) return div(A, C);
  return div(add(mul(A, zl), B), add(mul(C, zl), D));
}

/** Voltage gain V2/V1 = ZL/(A ZL + B); an open load gives 1/A. */
export function voltageGain(abcd: Mat, zl: Complex): Complex {
  const [[A, B]] = abcd;
  if (!isFiniteC(zl)) return div(ONE, A);
  return div(zl, add(mul(A, zl), B));
}

/** Current gain −I2/I1 (load current over input current) = 1/(C ZL + D). */
export function currentGain(abcd: Mat, zl: Complex): Complex {
  const [, [C, D]] = abcd;
  if (!isFiniteC(zl)) return ZERO;
  return div(ONE, add(mul(C, zl), D));
}

/* ------------------------------------------------------------------ */
/* Iterative and image impedances                                       */
/* ------------------------------------------------------------------ */

/** Principal complex square root. */
export function csqrt(a: Complex): Complex {
  const m = abs(a);
  const re = Math.sqrt((m + a.re) / 2);
  const im = Math.sqrt((m - a.re) / 2);
  return c(re, a.im < 0 ? -im : im);
}

/** Principal natural logarithm. */
export const clog = (a: Complex): Complex => c(Math.log(abs(a)), arg(a));

/** Picks, between ±w, the root with the positive real part. */
const passiveRoot = (w: Complex): Complex => (w.re < 0 ? neg(w) : w);

/**
 * Iterative impedance seen from port 1: the load Zk1 at port 2 such that the
 * input impedance is also Zk1. Solves C Z² + (D−A) Z − B = 0 and keeps the
 * root with positive real part. Zk2 is the same from port 2 (A and D swap).
 */
export function iterativeImpedances(abcd: Mat): { Zk1: Complex; Zk2: Complex } {
  const [[A, B], [C, D]] = abcd;
  const root = csqrt(add(mul(sub(A, D), sub(A, D)), mul(c(4), B, C)));
  const two_c = mul(c(2), C);
  return {
    Zk1: div(add(sub(A, D), passiveRoot(root)), two_c),
    Zk2: div(add(sub(D, A), passiveRoot(root)), two_c),
  };
}

/**
 * Iterative transfer constant Γ with e^Γ = I1/(−I2) when the output is loaded
 * with Zk1: e^Γ = C Zk1 + D. For a reciprocal two-port, cosh Γ = (A+D)/2.
 */
export function iterativeGamma(abcd: Mat): Complex {
  const { Zk1 } = iterativeImpedances(abcd);
  const [, [C, D]] = abcd;
  return clog(add(mul(C, Zk1), D));
}

/**
 * Image impedances: ZI1 = √(AB/(CD)), ZI2 = √(BD/(AC)); loading port 2 with
 * ZI2 gives ZI1 at port 1, and loading port 1 with ZI1 gives ZI2 at port 2.
 */
export function imageImpedances(abcd: Mat): { ZI1: Complex; ZI2: Complex } {
  const [[A, B], [C, D]] = abcd;
  return {
    ZI1: passiveRoot(csqrt(div(mul(A, B), mul(C, D)))),
    ZI2: passiveRoot(csqrt(div(mul(B, D), mul(A, C)))),
  };
}

/**
 * Image transfer constant θ with e^θ = √(V1 I1 / (V2 (−I2))) when both ports
 * are closed on their image impedances: e^θ = √(AD) + √(BC).
 */
export function imageTheta(abcd: Mat): Complex {
  const [[A, B], [C, D]] = abcd;
  return clog(add(csqrt(mul(A, D)), csqrt(mul(B, C))));
}

/* ------------------------------------------------------------------ */
/* Branch impedances from R, L, C                                       */
/* ------------------------------------------------------------------ */

/** Series R–L–C impedance at angular frequency w; C ≤ 0 means no capacitor. */
export function rlcImpedance(
  R: number,
  L: number,
  C: number,
  w: number,
): Complex {
  const xc = C > 0 && w > 0 ? -1 / (w * C) : 0;
  return c(R, w * L + xc);
}
