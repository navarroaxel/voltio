/**
 * Symmetrical components (Fortescue): transform and inverse on complex
 * triplets, line/phase relations, power, unbalanced star loads (with and
 * without neutral) and asymmetric faults. Pure TypeScript, no React.
 *
 * A "triplet" is [a, b, c] phase quantities; a "sequence triplet" is
 * [zero, positive, negative] = [x0, x1, x2] of phase a. The positive
 * (direct) phase order is a → b → c, with b lagging a by 120°.
 */
import {
  A_OP,
  A2_OP,
  ONE,
  ZERO,
  abs,
  add,
  c,
  conj,
  div,
  mul,
  neg,
  polarDeg,
  scale,
  sub,
  type Complex,
} from "@/lib/complex";

export type Triplet = [Complex, Complex, Complex];

/** √3 */
export const SQRT3 = Math.sqrt(3);
/** √3∠30° and √3∠−30°: line/phase factors */
export const SQRT3_P30: Complex = polarDeg(SQRT3, 30);
export const SQRT3_M30: Complex = polarDeg(SQRT3, -30);

/** Fortescue transformation matrix [A] (phase = A · sequence). */
export const MATRIX_A: [Triplet, Triplet, Triplet] = [
  [ONE, ONE, ONE],
  [ONE, A2_OP, A_OP],
  [ONE, A_OP, A2_OP],
];

/** Phase triplet → sequence triplet [x0, x1, x2]: (1/3)[A]*·[x] (equal to [A]⁻¹). */
export function toSequence([xa, xb, xc]: Triplet): Triplet {
  return [
    scale(add(xa, xb, xc), 1 / 3),
    scale(add(xa, mul(A_OP, xb), mul(A2_OP, xc)), 1 / 3),
    scale(add(xa, mul(A2_OP, xb), mul(A_OP, xc)), 1 / 3),
  ];
}

/** Sequence triplet [x0, x1, x2] → phase triplet [xa, xb, xc]. */
export function fromSequence([x0, x1, x2]: Triplet): Triplet {
  return [
    add(x0, x1, x2),
    add(x0, mul(A2_OP, x1), mul(A_OP, x2)),
    add(x0, mul(A_OP, x1), mul(A2_OP, x2)),
  ];
}

/** The three symmetrical systems (zero, positive, negative), each as an a-b-c triplet. */
export function sequenceSystems(seq: Triplet): [Triplet, Triplet, Triplet] {
  const [x0, x1, x2] = seq;
  return [
    [x0, x0, x0],
    [x1, mul(A2_OP, x1), mul(A_OP, x1)],
    [x2, mul(A_OP, x2), mul(A2_OP, x2)],
  ];
}

/** |I0|/|I1| and |I2|/|I1| (NaN-safe: Infinity when I1 = 0 and the other ≠ 0). */
export function unbalanceFactors(seq: Triplet): { zero: number; neg: number } {
  const m1 = abs(seq[1]);
  return { zero: abs(seq[0]) / m1, neg: abs(seq[2]) / m1 };
}

/** Phase (delta branch) → line sequence components of the current of a delta: Ia1 = Iab1·√3∠−30°, Ia2 = Iab2·√3∠+30°. */
export function deltaToLineCurrent(iab1: Complex, iab2: Complex) {
  return { i1: mul(iab1, SQRT3_M30), i2: mul(iab2, SQRT3_P30) };
}

/** Line → phase voltage of a star: Vab1 = Van1·√3∠+30°, Vab2 = Van2·√3∠−30°. */
export function phaseToLineVoltage(van1: Complex, van2: Complex) {
  return { vab1: mul(van1, SQRT3_P30), vab2: mul(van2, SQRT3_M30) };
}

/** Inverse of {@link phaseToLineVoltage}: Van1 = Vab1/(√3∠30°), Van2 = Vab2/(√3∠−30°). */
export function lineToPhaseVoltage(vab1: Complex, vab2: Complex) {
  return { van1: div(vab1, SQRT3_P30), van2: div(vab2, SQRT3_M30) };
}

/** Complex three-phase power from phase values: Σ U_k · conj(I_k). */
export function powerPhase(u: Triplet, i: Triplet): Complex {
  return add(...u.map((uk, k) => mul(uk, conj(i[k]))));
}

/** Complex three-phase power from sequence components: 3·(U0 I0* + U1 I1* + U2 I2*). */
export function powerSequence(u012: Triplet, i012: Triplet): Complex {
  return scale(add(...u012.map((uk, k) => mul(uk, conj(i012[k])))), 3);
}

/** Sequence impedances of an unbalanced load (diagonal Z0 and cross terms Z1, Z2). */
export function sequenceImpedances(za: Complex, zb: Complex, zc: Complex) {
  const [z0, z1, z2] = toSequence([za, zb, zc]);
  return { z0, z1, z2 };
}

// ---------------------------------------------------------------------------
// 3×3 complex linear solve (Cramer); small and exact enough for these circuits
// ---------------------------------------------------------------------------

type Mat3 = [Triplet, Triplet, Triplet];

const det3 = (m: Mat3): Complex =>
  add(
    mul(m[0][0], sub(mul(m[1][1], m[2][2]), mul(m[1][2], m[2][1]))),
    neg(mul(m[0][1], sub(mul(m[1][0], m[2][2]), mul(m[1][2], m[2][0])))),
    mul(m[0][2], sub(mul(m[1][0], m[2][1]), mul(m[1][1], m[2][0]))),
  );

/** Solves M·x = b; non-finite parts when M is singular. */
export function solve3(m: Mat3, b: Triplet): Triplet {
  const d = det3(m);
  const col = (k: number): Complex => {
    const mk = m.map((row, r) =>
      row.map((v, cIdx) => (cIdx === k ? b[r] : v)),
    ) as Mat3;
    return div(det3(mk), d);
  };
  return [col(0), col(1), col(2)];
}

// ---------------------------------------------------------------------------
// Unbalanced star load fed by a three-phase source
// ---------------------------------------------------------------------------

export interface StarLoadInput {
  /** source phase emf (e.g. balanced: E, a²E, aE) */
  e: Triplet;
  /** load impedances Za, Zb, Zc */
  z: Triplet;
  /** neutral impedance; `null` = no neutral (three-wire). 0 = solid neutral. */
  zn: Complex | null;
  /** impedance of each line (default 0) */
  zl?: Complex;
}

export interface StarLoadResult {
  /** line currents */
  i: Triplet;
  /** current in the neutral conductor, Ia+Ib+Ic = 3·Ia0 (0 without neutral) */
  inn: Complex;
  /** voltage between the load star point o' and the source neutral o */
  uoo: Complex;
  /** voltages across the load impedances, I_k·Z_k */
  u: Triplet;
}

const ZERO_Z = 1e-12;

/** Direct (phase-domain) solution by Millman: V_o'o = Σ E_k Y_k / (Σ Y_k + Y_n). */
export function solveStarDirect(inp: StarLoadInput): StarLoadResult {
  const zl = inp.zl ?? ZERO;
  const y = inp.z.map((zk) => div(ONE, add(zk, zl)));
  const yn =
    inp.zn === null
      ? ZERO
      : abs(inp.zn) < ZERO_Z
        ? c(Infinity, 0)
        : div(ONE, inp.zn);
  let uoo: Complex;
  if (inp.zn !== null && abs(inp.zn) < ZERO_Z) {
    uoo = ZERO;
  } else {
    const num = add(...inp.e.map((ek, k) => mul(ek, y[k])));
    uoo = div(num, add(y[0], y[1], y[2], yn));
  }
  const i = inp.e.map((ek, k) => mul(sub(ek, uoo), y[k])) as Triplet;
  const u = i.map((ik, k) => mul(ik, inp.z[k])) as Triplet;
  return { i, inn: inp.zn === null ? ZERO : add(...i), uoo, u };
}

export interface StarLoadSequenceResult extends StarLoadResult {
  e012: Triplet;
  i012: Triplet;
  /** sequence impedances of the load alone (Za0 diagonal, Za1/Za2 cross terms) */
  z: { z0: Complex; z1: Complex; z2: Complex };
}

/**
 * Solution by symmetrical components (course equations XIV/(3.1), (3.2)):
 *   E0 = I0·(Z0 + 3Zn) + I1·Z2 + I2·Z1
 *   E1 = I0·Z1 + I1·Z0 + I2·Z2
 *   E2 = I0·Z2 + I1·Z1 + I2·Z0
 * with the line impedance added to every phase (only Z0 changes).
 * Without neutral, I0 = 0 and U_o'o = E0 − U_a0.
 */
export function solveStarSequence(inp: StarLoadInput): StarLoadSequenceResult {
  const zl = inp.zl ?? ZERO;
  const z = sequenceImpedances(...inp.z);
  const e012 = toSequence(inp.e);
  const z0 = add(z.z0, zl);
  let i012: Triplet;
  if (inp.zn === null) {
    const sub2 = solve3(
      [
        [ONE, ZERO, ZERO],
        [ZERO, z0, z.z2],
        [ZERO, z.z1, z0],
      ],
      [ZERO, e012[1], e012[2]],
    );
    i012 = [ZERO, sub2[1], sub2[2]];
  } else {
    const z0n = add(z0, scale(inp.zn, 3));
    i012 = solve3(
      [
        [z0n, z.z2, z.z1],
        [z.z1, z0, z.z2],
        [z.z2, z.z1, z0],
      ],
      e012,
    );
  }
  const i = fromSequence(i012);
  const uoo =
    inp.zn === null
      ? sub(e012[0], add(mul(i012[1], z.z2), mul(i012[2], z.z1)))
      : scale(mul(i012[0], inp.zn), 3);
  const u = i.map((ik, k) => mul(ik, inp.z[k])) as Triplet;
  return {
    i,
    inn: scale(i012[0], 3),
    uoo,
    u,
    e012,
    i012,
    z,
  };
}

/** Balanced positive- or negative-sequence source of phase-to-neutral rms `e`. */
export function balancedSource(
  e: number,
  order: "direct" | "inverse",
): Triplet {
  return order === "direct"
    ? [polarDeg(e, 0), polarDeg(e, -120), polarDeg(e, 120)]
    : [polarDeg(e, 0), polarDeg(e, 120), polarDeg(e, -120)];
}

// ---------------------------------------------------------------------------
// Asymmetric faults
// ---------------------------------------------------------------------------

export type FaultType = "slg" | "ll" | "llg" | "open";

export interface FaultInput {
  /** pre-fault phase-a voltage (phase-to-neutral), the positive-sequence emf */
  e: Complex;
  /** Thevenin sequence impedances seen from the fault point (without Zn) */
  z1: Complex;
  z2: Complex;
  z0: Complex;
  /** neutral-to-ground impedance (default 0); it enters only the zero-sequence network, ×3 */
  zn?: Complex;
  /** fault impedance (default 0): phase–ground for slg, between phases for ll, common to ground for llg */
  zf?: Complex;
}

export interface FaultResult {
  type: FaultType;
  i012: Triplet;
  /** phase currents of the fault point */
  i: Triplet;
  /** current of the fault: Ia (slg), |Ib| = |Ic| (ll, open), ground current 3·I0 (llg) */
  iFault: Complex;
  u012: Triplet;
  /** phase voltages at the fault point (open: voltages of the load phases w.r.t. its star point) */
  u: Triplet;
}

/**
 * Faults on phase a (slg), between phases b-c (ll), phases b-c to ground (llg)
 * and loss of phase a (open). Sequence networks connected as in the course:
 *  - slg: Z1 + Z2 + (Z0 + 3Zn + 3Zf) in series
 *  - ll: Z1 + Z2 + Zf in series, no zero sequence
 *  - llg: Z1 in series with Z2 ∥ (Z0 + 3Zn + 3Zf)
 *  - open: Z1 + Z2 in series (same currents as ll with Zf = 0)
 */
export function solveFault(type: FaultType, inp: FaultInput): FaultResult {
  const { e, z1, z2, z0 } = inp;
  const zn = inp.zn ?? ZERO;
  const zf = inp.zf ?? ZERO;
  const z0e = add(z0, scale(zn, 3));
  let i0: Complex, i1: Complex, i2: Complex;
  if (type === "slg") {
    i1 = div(e, add(z1, z2, z0e, scale(zf, 3)));
    i0 = i1;
    i2 = i1;
  } else if (type === "ll" || type === "open") {
    i1 = div(e, add(z1, z2, type === "ll" ? zf : ZERO));
    i0 = ZERO;
    i2 = neg(i1);
  } else {
    const z0f = add(z0e, scale(zf, 3));
    const par = div(mul(z2, z0f), add(z2, z0f));
    i1 = div(e, add(z1, par));
    i2 = neg(mul(i1, div(z0f, add(z2, z0f))));
    i0 = neg(mul(i1, div(z2, add(z2, z0f))));
  }
  const i012: Triplet = [i0, i1, i2];
  const i = fromSequence(i012);
  let u012: Triplet;
  if (type === "open") {
    // voltages across the load phases: Z1·I1 and Z2·I2, nothing in zero sequence
    u012 = [ZERO, mul(z1, i1), mul(z2, i2)];
  } else {
    u012 = [neg(mul(i0, z0e)), sub(e, mul(i1, z1)), neg(mul(i2, z2))];
  }
  const u = fromSequence(u012);
  const iFault = type === "slg" ? i[0] : type === "llg" ? scale(i0, 3) : i[1];
  return { type, i012, i, iFault, u012, u };
}
