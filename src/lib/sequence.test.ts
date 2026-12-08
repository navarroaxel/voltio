import { describe, expect, it } from "vitest";
import {
  A_OP,
  abs,
  add,
  argDeg,
  c,
  close,
  conj,
  div,
  mul,
  polarDeg,
  scale,
  sub,
  type Complex,
} from "@/lib/complex";
import {
  MATRIX_A,
  SQRT3,
  balancedSource,
  deltaToLineCurrent,
  fromSequence,
  lineToPhaseVoltage,
  phaseToLineVoltage,
  powerPhase,
  powerSequence,
  sequenceImpedances,
  sequenceSystems,
  solve3,
  solveFault,
  solveStarDirect,
  solveStarSequence,
  toSequence,
  unbalanceFactors,
  type FaultInput,
  type FaultType,
  type Triplet,
} from "@/lib/sequence";

const near = (x: number, y: number, tol = 1e-6) =>
  expect(Math.abs(x - y)).toBeLessThanOrEqual(tol);
const nearC = (a: Complex, b: Complex, tol = 1e-6) =>
  expect(close(a, b, tol)).toBe(true);

describe("Fortescue transform", () => {
  it("balanced direct triplet has only positive sequence", () => {
    const [i0, i1, i2] = toSequence(balancedSource(10, "direct"));
    near(abs(i0), 0);
    near(abs(i1), 10);
    near(abs(i2), 0);
  });
  it("balanced inverse triplet has only negative sequence", () => {
    const [i0, i1, i2] = toSequence(balancedSource(10, "inverse"));
    near(abs(i0), 0);
    near(abs(i1), 0);
    near(abs(i2), 10);
  });
  it("three equal phasors are pure zero sequence", () => {
    const x = polarDeg(5, 20);
    const [x0, x1, x2] = toSequence([x, x, x]);
    nearC(x0, x);
    near(abs(x1), 0);
    near(abs(x2), 0);
  });
  it("a single phase carrying I splits into I/3 in each sequence", () => {
    const seq = toSequence([c(9, 0), c(0, 0), c(0, 0)]);
    seq.forEach((s) => nearC(s, c(3, 0)));
  });
  it("round trip and matrix properties", () => {
    const t: Triplet = [
      polarDeg(1.23, 30),
      polarDeg(0.42, -100),
      polarDeg(0.88, 170),
    ];
    const back = fromSequence(toSequence(t));
    back.forEach((v, k) => nearC(v, t[k]));
    // A^T = A, A^T · A* = 3 I
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 3; k++) {
        nearC(MATRIX_A[r][k], MATRIX_A[k][r]);
        const dot = add(
          ...[0, 1, 2].map((m) => mul(MATRIX_A[m][r], conj(MATRIX_A[m][k]))),
        );
        nearC(dot, r === k ? c(3, 0) : c(0, 0));
      }
  });
  it("the three symmetrical systems add up to the original triplet", () => {
    const t: Triplet = [
      polarDeg(1.2, 30),
      polarDeg(0.4, -100),
      polarDeg(0.9, 170),
    ];
    const sys = sequenceSystems(toSequence(t));
    sys.forEach((s) => {
      near(abs(s[0]), abs(s[1]));
      near(abs(s[1]), abs(s[2]));
    });
    t.forEach((v, k) => nearC(v, add(sys[0][k], sys[1][k], sys[2][k])));
  });
  it("unbalance factors", () => {
    const f = unbalanceFactors(toSequence([c(9, 0), c(0, 0), c(0, 0)]));
    near(f.zero, 1);
    near(f.neg, 1);
  });
  it("1 + a + a² = 0", () => {
    nearC(add(c(1, 0), A_OP, mul(A_OP, A_OP)), c(0, 0));
  });
});

describe("line / phase relations", () => {
  it("delta currents: Ia1 = Iab1·√3∠−30°, Ia2 = Iab2·√3∠+30°", () => {
    // delta branch currents; line currents Ia = Iab − Ica
    const iab = polarDeg(3, 10);
    const ibc = polarDeg(5, -140);
    const ica = polarDeg(2, 100);
    const line: Triplet = [sub(iab, ica), sub(ibc, iab), sub(ica, ibc)];
    const [l0, l1, l2] = toSequence(line);
    const [, p1, p2] = toSequence([iab, ibc, ica]);
    const r = deltaToLineCurrent(p1, p2);
    near(abs(l0), 0);
    nearC(l1, r.i1);
    nearC(l2, r.i2);
    near(abs(r.i1) / abs(p1), SQRT3);
    near(argDeg(div(r.i1, p1)), -30);
    near(argDeg(div(r.i2, p2)), 30);
  });
  it("star voltages: Vab1 = Van1·√3∠30°, Vab2 = Van2·√3∠−30°; no zero sequence in line voltages", () => {
    const van: Triplet = [
      polarDeg(100, 0),
      polarDeg(80, -110),
      polarDeg(120, 130),
    ];
    const vab: Triplet = [
      sub(van[0], van[1]),
      sub(van[1], van[2]),
      sub(van[2], van[0]),
    ];
    const [v0, v1, v2] = toSequence(vab);
    const [, p1, p2] = toSequence(van);
    near(abs(v0), 0);
    const r = phaseToLineVoltage(p1, p2);
    nearC(v1, r.vab1);
    nearC(v2, r.vab2);
    const back = lineToPhaseVoltage(v1, v2);
    nearC(back.van1, p1);
    nearC(back.van2, p2);
  });
});

describe("power in sequence components", () => {
  it("S = Σ U_k I_k* = 3 (U0 I0* + U1 I1* + U2 I2*)", () => {
    const u: Triplet = [
      polarDeg(110, 5),
      polarDeg(95, -118),
      polarDeg(120, 128),
    ];
    const i: Triplet = [polarDeg(4, -20), polarDeg(6, -150), polarDeg(2, 90)];
    nearC(powerPhase(u, i), powerSequence(toSequence(u), toSequence(i)), 1e-6);
  });
});

describe("sequence impedances of a load", () => {
  it("balanced load: Z0 = Z, Z1 = Z2 = 0", () => {
    const z = c(10, 5);
    const s = sequenceImpedances(z, z, z);
    nearC(s.z0, z);
    nearC(s.z1, c(0, 0));
    nearC(s.z2, c(0, 0));
  });
});

describe("solve3", () => {
  it("solves a complex system", () => {
    const m: [Triplet, Triplet, Triplet] = [
      [c(2, 1), c(0, 1), c(1, 0)],
      [c(1, 0), c(3, -1), c(0, 2)],
      [c(0, 1), c(1, 1), c(4, 0)],
    ];
    const x: Triplet = [c(1, 2), c(-1, 0.5), c(2, -1)];
    const b = m.map((row) =>
      add(...row.map((v, k) => mul(v, x[k]))),
    ) as Triplet;
    solve3(m, b).forEach((v, k) => nearC(v, x[k]));
  });
});

describe("unbalanced star load: sequence method = direct method", () => {
  // Final 29/07/2024: Za = 10−j5, Zb = 8+j5, Zc = 12, ZL = 2, Zn = 2, E = 100∠0° direct
  const base = {
    e: balancedSource(100, "direct"),
    z: [c(10, -5), c(8, 5), c(12, 0)] as Triplet,
    zl: c(2, 0),
  };
  it("with neutral conductor (exam 1)", () => {
    const inp = { ...base, zn: c(2, 0) };
    const d = solveStarDirect(inp);
    const q = solveStarSequence(inp);
    d.i.forEach((v, k) => nearC(v, q.i[k], 1e-9));
    nearC(d.inn, q.inn, 1e-9);
    nearC(d.uoo, q.uoo, 1e-9);
    // published numbers of the note
    near(abs(d.i[0]), 8.13, 0.005);
    near(argDeg(d.i[0]), 19.5, 0.05);
    near(abs(d.i[1]), 9.169, 0.0005);
    near(argDeg(d.i[1]), -142.28, 0.005);
    near(abs(d.i[2]), 6.591, 0.0005);
    near(argDeg(d.i[2]), 118.81, 0.005);
    near(abs(d.inn), 3.991, 0.0005);
    near(argDeg(d.inn), 133.85, 0.005);
    near(abs(q.i012[0]), 1.3304, 0.00005);
    near(abs(q.i012[1]), 7.585, 0.0005);
    near(abs(q.i012[2]), 2.2867, 0.00005);
    near(abs(q.z.z1), 3.9294, 0.00005);
    near(abs(q.z.z2), 1.9731, 0.00005);
    nearC(q.z.z0, c(10, 0));
  });
  it("Kirchhoff holds: Ia + Ib + Ic = In and Uo'o = Zn·In", () => {
    const d = solveStarDirect({ ...base, zn: c(2, 0) });
    nearC(add(...d.i), d.inn);
    nearC(d.uoo, scale(d.inn, 2));
  });
  it("without neutral: I0 = 0, Uo'o = E0 − Ua0", () => {
    const inp = { ...base, zn: null };
    const d = solveStarDirect(inp);
    const q = solveStarSequence(inp);
    d.i.forEach((v, k) => nearC(v, q.i[k], 1e-9));
    nearC(d.uoo, q.uoo, 1e-9);
    near(abs(add(...d.i)), 0, 1e-9);
    near(abs(q.i012[0]), 0, 1e-12);
  });
  it("solid neutral (Zn = 0) gives Uo'o = 0 in both methods", () => {
    const d = solveStarDirect({ ...base, zn: c(0, 0) });
    const q = solveStarSequence({ ...base, zn: c(0, 0) });
    nearC(d.uoo, c(0, 0));
    nearC(q.uoo, c(0, 0));
    d.i.forEach((v, k) => nearC(v, q.i[k], 1e-9));
  });
  it("balanced load: sequences decouple", () => {
    const z = c(12, 6);
    const q = solveStarSequence({
      e: balancedSource(100, "direct"),
      z: [z, z, z],
      zn: null,
    });
    near(abs(q.i012[2]), 0, 1e-12);
    nearC(q.i012[1], div(c(100, 0), z));
  });
});

describe("lab: R = 140 Ω, (140 Ω ∥ 24 µF), 16 µF, 120 V phase, 50 Hz, no neutral", () => {
  const w = 2 * Math.PI * 50;
  const zr = c(140, 0);
  const zs = div(c(1, 0), c(1 / 140, w * 24e-6));
  const zt = c(0, -1 / (w * 16e-6));
  const solve = (order: "direct" | "inverse") =>
    solveStarSequence({
      e: balancedSource(120, order),
      z: [zr, zs, zt],
      zn: null,
    });
  it("load impedances and sequence impedances", () => {
    near(abs(zs), 96.283, 0.001);
    near(argDeg(zs), -46.55, 0.01);
    near(abs(zt), 198.944, 0.001);
    const z = sequenceImpedances(zr, zs, zt);
    near(abs(z.z0), 112.94, 0.005);
    near(abs(z.z1), 63.943, 0.001);
    near(abs(z.z2), 77.278, 0.001);
  });
  it("direct sequence: currents, voltages and Uo'o", () => {
    const q = solve("direct");
    const d = solveStarDirect({
      e: balancedSource(120, "direct"),
      z: [zr, zs, zt],
      zn: null,
    });
    q.i.forEach((v, k) => nearC(v, d.i[k], 1e-9));
    near(abs(q.i[0]), 1.1916, 0.0005);
    near(abs(q.i[1]), 0.426, 0.0005);
    near(abs(q.i[2]), 0.9561, 0.0005);
    near(abs(q.i012[1]), 0.7969, 0.0005);
    near(abs(q.i012[2]), 0.4512, 0.0005);
    near(abs(q.uoo), 86.6, 0.05);
    near(abs(q.u[0]), 166.83, 0.01);
    near(abs(q.u[1]), 41.02, 0.01);
    near(abs(q.u[2]), 190.22, 0.01);
  });
  it("inverse phase order swaps I1 and I2", () => {
    const dir = solve("direct");
    const inv = solve("inverse");
    near(abs(inv.i012[2]), abs(dir.i012[1]), 1e-9);
    near(abs(inv.i012[1]), 0.5453, 0.0005);
  });
  it("reversing the source order AND swapping loads S and T swaps I1 and I2 exactly", () => {
    const dir = solve("direct");
    const sw = solveStarSequence({
      e: balancedSource(120, "inverse"),
      z: [zr, zt, zs],
      zn: null,
    });
    nearC(sw.i012[1], dir.i012[2], 1e-9);
    nearC(sw.i012[2], dir.i012[1], 1e-9);
  });
  it("measured source voltages (ideal angles): E1 = 120,50 V, E0 = E2 = 0,208 V", () => {
    const [e0, e1, e2] = toSequence([
      polarDeg(120.9, 0),
      polarDeg(120.4, -120),
      polarDeg(120.2, 120),
    ]);
    near(abs(e1), 120.5, 0.0005);
    near(abs(e0), 0.2082, 0.00005);
    near(abs(e2), 0.2082, 0.00005);
  });
  it("closed neutral (Zn = 0): In = 1,648 A", () => {
    const q = solveStarSequence({
      e: balancedSource(120, "direct"),
      z: [zr, zs, zt],
      zn: c(0, 0),
    });
    near(abs(q.inn), 1.6476, 0.0005);
  });
});

// ---------------------------------------------------------------------------
// Faults: phase-domain reference
// ---------------------------------------------------------------------------

/** Impedance matrix of a three-phase element from its sequence impedances: A·diag(Z0,Z1,Z2)·A⁻¹. */
function phaseMatrix(z0: Complex, z1: Complex, z2: Complex): Complex[][] {
  const z = [z0, z1, z2];
  const ainv = [0, 1, 2].map((r) =>
    [0, 1, 2].map((k) => scale(conj(MATRIX_A[r][k]), 1 / 3)),
  );
  return [0, 1, 2].map((r) =>
    [0, 1, 2].map((k) =>
      add(...[0, 1, 2].map((m) => mul(MATRIX_A[r][m], z[m], ainv[m][k]))),
    ),
  );
}

/** Solves the fault in the phase domain by writing the boundary conditions as a 3×3 system. */
function faultPhaseDomain(type: FaultType, inp: FaultInput): Triplet {
  const zn = inp.zn ?? c(0, 0);
  const zf = inp.zf ?? c(0, 0);
  const zm = phaseMatrix(inp.z0, inp.z1, inp.z2).map((row) =>
    row.map((v) => add(v, zn)),
  );
  const e = balancedSource(1, "direct").map((x) => mul(x, inp.e)) as Triplet;
  // terminal voltage row k as coefficients on (Ia, Ib, Ic) and a constant: U_k = E_k − Σ Zm[k][m] I_m
  const urow = (k: number) => ({
    coef: zm[k].map((v) => scale(v, -1)) as Triplet,
    k0: e[k],
  });
  const rows: { coef: Triplet; rhs: Complex }[] = [];
  const unit = (m: number): Triplet =>
    [0, 1, 2].map((x) => (x === m ? c(1, 0) : c(0, 0))) as Triplet;
  if (type === "slg") {
    rows.push({ coef: unit(1), rhs: c(0, 0) }, { coef: unit(2), rhs: c(0, 0) });
    // Ua = Zf·Ia → coef_a·I + E_a − Zf Ia = 0
    const u = urow(0);
    rows.push({
      coef: u.coef.map((v, m) => sub(v, m === 0 ? zf : c(0, 0))) as Triplet,
      rhs: scale(u.k0, -1),
    });
  } else if (type === "ll" || type === "open") {
    const zff = type === "ll" ? zf : c(0, 0);
    rows.push({ coef: unit(0), rhs: c(0, 0) });
    rows.push({ coef: [c(0, 0), c(1, 0), c(1, 0)], rhs: c(0, 0) });
    // Ub − Uc = Zf·Ib
    const ub = urow(1);
    const uc = urow(2);
    rows.push({
      coef: ub.coef.map((v, m) =>
        sub(sub(v, uc.coef[m]), m === 1 ? zff : c(0, 0)),
      ) as Triplet,
      rhs: scale(sub(ub.k0, uc.k0), -1),
    });
  } else {
    rows.push({ coef: unit(0), rhs: c(0, 0) });
    // Ub = Zf (Ib + Ic), Uc = Zf (Ib + Ic)
    for (const k of [1, 2]) {
      const u = urow(k);
      rows.push({
        coef: u.coef.map((v, m) => sub(v, m > 0 ? zf : c(0, 0))) as Triplet,
        rhs: scale(u.k0, -1),
      });
    }
  }
  return solve3(
    rows.map((r) => r.coef) as [Triplet, Triplet, Triplet],
    rows.map((r) => r.rhs) as Triplet,
  );
}

describe("asymmetric faults", () => {
  const cases: [string, FaultInput][] = [
    [
      "Zn = 0, Zf = 0",
      { e: c(7620, 0), z1: c(0, 4), z2: c(0, 4), z0: c(0, 10) },
    ],
    [
      "with Zn and Zf",
      {
        e: c(7620, 0),
        z1: c(0.5, 4),
        z2: c(0.5, 4),
        z0: c(1, 10),
        zn: c(0, 2),
        zf: c(1.5, 0.5),
      },
    ],
    [
      "Z1 ≠ Z2 (rotating machine)",
      {
        e: polarDeg(100, 12),
        z1: c(3.6, 3.6),
        z2: c(0.15, 0.5),
        z0: c(1, 2),
        zf: c(0.3, 0),
      },
    ],
  ];
  const types: FaultType[] = ["slg", "ll", "llg", "open"];
  for (const [name, inp] of cases)
    for (const type of types)
      it(`${type}: sequence method = phase-domain method (${name})`, () => {
        const r = solveFault(type, inp);
        const ref = faultPhaseDomain(type, inp);
        r.i.forEach((v, k) => nearC(v, ref[k], 1e-6 * (1 + abs(ref[k]))));
      });

  const base: FaultInput = {
    e: c(7620, 0),
    z1: c(0, 4),
    z2: c(0, 4),
    z0: c(0, 10),
  };
  it("slg: Ia = 3E/(Z1+Z2+Z0), all sequence currents equal", () => {
    const r = solveFault("slg", base);
    near(abs(r.i[0]), 1270, 1e-6);
    nearC(r.i012[0], r.i012[1]);
    nearC(r.i012[1], r.i012[2]);
    near(abs(r.i[1]), 0, 1e-6);
    near(abs(r.i[2]), 0, 1e-6);
    near(abs(r.u[0]), 0, 1e-6);
  });
  it("ll: I0 = 0, I1 = −I2, |If| = √3·|I1|", () => {
    const r = solveFault("ll", base);
    near(abs(r.i012[0]), 0, 1e-9);
    nearC(r.i012[1], scale(r.i012[2], -1));
    near(abs(r.iFault), SQRT3 * 952.5, 1e-6);
    near(abs(r.iFault), 1649.8, 0.05);
    nearC(r.i[1], scale(r.i[2], -1));
    near(abs(r.i[0]), 0, 1e-9);
    // the healthy phase keeps its voltage and the faulted ones meet at −E/2
    near(abs(r.u[0]), 7620, 1e-6);
    nearC(r.u[1], r.u[2]);
    nearC(r.u[1], c(-3810, 0), 1e-6);
  });
  it("llg: Ua1 = Ua2 and If = 3·I0", () => {
    const r = solveFault("llg", base);
    nearC(r.u012[1], r.u012[2]);
    nearC(add(r.i[1], r.i[2]), scale(r.i012[0], 3));
    near(abs(r.iFault), 952.5, 1e-6);
    near(abs(r.i012[1]), 1111.25, 0.01);
    near(abs(r.u[1]), 0, 1e-6);
    near(abs(r.u[2]), 0, 1e-6);
  });
  it("open phase: I1 = E/(Z1+Z2), |Ib| = √3·|I1|", () => {
    const r = solveFault("open", base);
    near(abs(r.i012[1]), 952.5, 1e-6);
    near(abs(r.i[1]), SQRT3 * 952.5, 1e-6);
    near(abs(r.i[0]), 0, 1e-9);
    // balanced load Z1 = Z2: the open phase carries no voltage
    near(abs(r.u[0]), 0, 1e-6);
  });
  it("Zn only matters in the zero-sequence network, ×3", () => {
    const withZn = solveFault("slg", { ...base, zn: c(0, 2) });
    const equal = solveFault("slg", { ...base, z0: c(0, 16) });
    nearC(withZn.i[0], equal.i[0]);
    const ll = solveFault("ll", { ...base, zn: c(0, 2) });
    nearC(ll.i[1], solveFault("ll", base).i[1]);
  });
  it("comparison: the slg current exceeds the three-phase current when Z0 < Z1", () => {
    const small: FaultInput = { ...base, z0: c(0, 1) };
    const three = abs(div(base.e, base.z1));
    expect(abs(solveFault("slg", small).iFault)).toBeGreaterThan(three);
  });
});

describe("numbers printed in the notes and exams", () => {
  it("theorem example: 10∠0°, 6∠−90°, 4∠150°", () => {
    const t: Triplet = [polarDeg(10, 0), polarDeg(6, -90), polarDeg(4, 150)];
    const [s0, s1, s2] = toSequence(t);
    near(abs(s0), 2.554, 0.0005);
    near(argDeg(s0), -31.47, 0.005);
    near(abs(s1), 6.44, 0.005);
    near(argDeg(s1), 15, 0.005);
    near(abs(s2), 1.636, 0.0005);
    near(argDeg(s2), -11.76, 0.005);
  });
  it("power example: S = 1371,04 + j687,41 VA", () => {
    const u: Triplet = [
      polarDeg(100, 0),
      polarDeg(90, -115),
      polarDeg(105, 125),
    ];
    const i: Triplet = [polarDeg(5, -30), polarDeg(8, -140), polarDeg(3, 100)];
    const s = powerPhase(u, i);
    near(s.re, 1371.04, 0.005);
    near(s.im, 687.41, 0.005);
  });
  it("exam: motor without neutral, |Uab| = |Uca| = 365 V, |Ubc| = 312 V (ABC positive)", () => {
    const th = Math.acos(-312 / (2 * 365));
    const uab = polarDeg(365, 0);
    const ubc = polarDeg(312, -(th * 180) / Math.PI);
    const uca = scale(add(uab, ubc), -1);
    near(abs(uca), 365, 1e-9);
    const [u0, u1, u2] = toSequence([uab, ubc, uca]);
    near(abs(u0), 0, 1e-9);
    near(abs(u1), 346.52, 0.005);
    near(abs(u2), 34.52, 0.005);
    const { van1, van2 } = lineToPhaseVoltage(u1, u2);
    near(abs(van1), 200.06, 0.005);
    near(abs(van2), 19.93, 0.005);
    const i1 = div(van1, c(3.6, 3.6));
    const i2 = div(van2, c(0.15, 0.5));
    const i = fromSequence([c(0, 0), i1, i2]);
    near(abs(i1), 39.3, 0.05);
    near(abs(i2), 38.17, 0.005);
    near(abs(i[0]), 75.12, 0.005);
    near(abs(i[1]), 21.19, 0.005);
    near(abs(i[2]), 53.97, 0.005);
    // three-wire: the line currents add up to zero
    near(abs(add(...i)), 0, 1e-9);
    // opposite phase order (ACB): the motor sees almost only negative sequence
    const rev = toSequence([
      uab,
      polarDeg(312, (th * 180) / Math.PI),
      scale(add(uab, polarDeg(312, (th * 180) / Math.PI)), -1),
    ]);
    near(abs(rev[1]), 34.52, 0.005);
    near(abs(rev[2]), 346.52, 0.005);
    const { van1: r1, van2: r2 } = lineToPhaseVoltage(rev[1], rev[2]);
    const ir = fromSequence([
      c(0, 0),
      div(r1, c(3.6, 3.6)),
      div(r2, c(0.15, 0.5)),
    ]);
    near(abs(ir[0]), 386.7, 0.05);
    near(abs(ir[1]), 379.92, 0.005);
    near(abs(ir[2]), 383.15, 0.005);
  });
  it("exam: phase-sequence detector with two lamps (100 Ω) and Z = 10 + j80 Ω, 220 V line", () => {
    const z: Triplet = [c(100, 0), c(100, 0), c(10, 80)];
    const dir = solveStarDirect({
      e: balancedSource(220 / SQRT3, "direct"),
      z,
      zn: null,
    });
    near(abs(dir.u[0]), 66.4, 0.05);
    near(abs(dir.u[1]), 194.79, 0.005);
    near(abs(dir.u[2]), 153.61, 0.005);
    // swapping two terminals = inverse order
    const inv = solveStarDirect({
      e: balancedSource(220 / SQRT3, "inverse"),
      z,
      zn: null,
    });
    near(abs(inv.u[0]), 194.79, 0.005);
    near(abs(inv.u[1]), 66.4, 0.05);
    const seq = solveStarSequence({
      e: balancedSource(220 / SQRT3, "direct"),
      z,
      zn: null,
    });
    near(abs(seq.u[1]), 194.79, 0.005);
  });
});

describe("fault note example: generator + Δ–Yg transformer + line", () => {
  // Z1 = Z2 = j2 + j1,5 + j3 = j6,5 Ω; the Δ on the generator side blocks the zero sequence:
  // Z0 = j1,5 + j9 = j10,5 Ω (generator and its Zn do not appear)
  const net: FaultInput = {
    e: c(7620, 0),
    z1: c(0, 6.5),
    z2: c(0, 6.5),
    z0: c(0, 10.5),
  };
  it("fault currents", () => {
    near(abs(solveFault("slg", net).iFault), 972.77, 0.005);
    near(abs(solveFault("ll", net).iFault), 1015.25, 0.005);
    const g = solveFault("llg", net);
    near(abs(g.iFault), 831.27, 0.005);
    near(Math.max(...g.i.map((x) => abs(x))), 1097.03, 0.005);
    near(7620 / 6.5, 1172.31, 0.005);
  });
  it("voltages of the example Z1 = Z2 = j4, Z0 = j10", () => {
    const b: FaultInput = {
      e: c(7620, 0),
      z1: c(0, 4),
      z2: c(0, 4),
      z0: c(0, 10),
    };
    near(abs(solveFault("slg", b).u[1]), 9158.1, 0.05);
    near(abs(solveFault("llg", b).u[0]), 9525, 1e-6);
    const g = solveFault("llg", b);
    near(Math.max(...g.i.map((x) => abs(x))), 1717.14, 0.005);
  });
});
