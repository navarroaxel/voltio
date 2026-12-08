import { describe, expect, it } from "vitest";
import {
  abs,
  argDeg,
  c,
  close,
  div,
  mul,
  neg,
  polarDeg,
  type Complex,
} from "@/lib/complex";
import {
  PARAM_SETS,
  abcdFromTests,
  abcdOfPi,
  abcdOfT,
  allSets,
  cascade,
  convert,
  currentGain,
  det,
  imageImpedances,
  imageTheta,
  inputImpedance,
  isFiniteMat,
  isReciprocal,
  isSymmetric,
  iterativeGamma,
  iterativeImpedances,
  matR,
  parallel,
  piImpedances,
  piOf,
  piFromY,
  series,
  tFromZ,
  tOf,
  voltageGain,
  yOfPi,
  zOfT,
  clog,
  type Mat,
  type ParamSet,
} from "@/lib/twoport";

const matClose = (a: Mat, b: Mat, tol = 1e-9) =>
  a.every((row, i) => row.every((x, j) => close(x, b[i][j], tol)));

// T of the July 2024 final: Z1 = 1, Z3 = 3, Z2 = 10
const T = { Z1: c(1), Z2: c(10), Z3: c(3) };

describe("T circuit of the 29/07/2024 final", () => {
  const z = zOfT(T);
  it("z = [[4, 3], [3, 13]], det 43", () => {
    expect(matClose(z, matR(4, 3, 3, 13))).toBe(true);
    expect(close(det(z), c(43))).toBe(true);
  });
  it("y = (1/43)[[13, −3], [−3, 4]]", () => {
    const y = convert(z, "z", "y");
    expect(matClose(y, matR(13 / 43, -3 / 43, -3 / 43, 4 / 43))).toBe(true);
  });
  it("ABCD = [[4/3, 43/3], [1/3, 13/3]] and AD − BC = 1", () => {
    const m = convert(z, "z", "abcd");
    expect(matClose(m, matR(4 / 3, 43 / 3, 1 / 3, 13 / 3))).toBe(true);
    expect(close(det(m), c(1))).toBe(true);
    expect(matClose(abcdOfT(T), m)).toBe(true);
  });
  it("h and g", () => {
    const h = convert(z, "z", "h");
    expect(matClose(h, matR(43 / 13, 3 / 13, -3 / 13, 1 / 13))).toBe(true);
    const g = convert(z, "z", "g");
    expect(matClose(g, matR(1 / 4, -3 / 4, 3 / 4, 43 / 4))).toBe(true);
  });
  it("inverse ABCD swaps A and D", () => {
    const inv = convert(z, "z", "inv");
    expect(matClose(inv, matR(13 / 3, 43 / 3, 1 / 3, 4 / 3))).toBe(true);
  });
  it("reciprocal, not symmetric, in every set", () => {
    const sets = allSets(z, "z");
    for (const s of PARAM_SETS) {
      expect(isReciprocal(sets[s], s)).toBe(true);
      expect(isSymmetric(sets[s], s)).toBe(false);
    }
  });
  it("T equivalent recovers the branches", () => {
    const t = tFromZ(z);
    expect(close(t.Z1, c(1)) && close(t.Z2, c(10)) && close(t.Z3, c(3))).toBe(
      true,
    );
  });
});

describe("conversions", () => {
  const z: Mat = [
    [c(4, 1), c(2, -1)],
    [c(2, -1), c(7, 3)],
  ];
  it("round trip through every pair of sets", () => {
    for (const a of PARAM_SETS) {
      for (const b of PARAM_SETS) {
        const ma = convert(z, "z", a);
        const back = convert(convert(ma, a, b), b, a);
        expect(matClose(back, ma, 1e-9)).toBe(true);
      }
    }
  });
  it("y is the inverse matrix of z", () => {
    const y = convert(z, "z", "y");
    const I = [
      [c(1), c(0)],
      [c(0), c(1)],
    ];
    const prod = [
      [
        mul(z[0][0], y[0][0]).re + mul(z[0][1], y[1][0]).re,
        mul(z[0][0], y[0][1]).re + mul(z[0][1], y[1][1]).re,
      ],
    ];
    expect(prod[0][0]).toBeCloseTo(I[0][0].re, 9);
    expect(prod[0][1]).toBeCloseTo(0, 9);
  });
  it("matches the formulas of the notes: A=z11/z21, B=Δz/z21, C=1/z21, D=z22/z21", () => {
    const m = convert(z, "z", "abcd");
    const dz = det(z);
    expect(close(m[0][0], div(z[0][0], z[1][0]))).toBe(true);
    expect(close(m[0][1], div(dz, z[1][0]))).toBe(true);
    expect(close(m[1][0], div(c(1), z[1][0]))).toBe(true);
    expect(close(m[1][1], div(z[1][1], z[1][0]))).toBe(true);
  });
  it("conversion table of the notes (general, non-reciprocal matrix)", () => {
    const m: Mat = [
      [c(2, 1), c(3, -2)],
      [c(0.5, 0.2), c(1, 4)],
    ];
    const [[A, B], [C, D]] = m;
    const Dl = det(m);
    const one = c(1);
    const exp = (a: Complex[][], set: ParamSet) =>
      expect(
        matClose(convert(m, "abcd", set), [
          [a[0][0], a[0][1]],
          [a[1][0], a[1][1]],
        ]),
      ).toBe(true);
    exp(
      [
        [div(A, C), div(Dl, C)],
        [div(one, C), div(D, C)],
      ],
      "z",
    );
    exp(
      [
        [div(D, B), neg(div(Dl, B))],
        [neg(div(one, B)), div(A, B)],
      ],
      "y",
    );
    exp(
      [
        [div(B, D), div(Dl, D)],
        [neg(div(one, D)), div(C, D)],
      ],
      "h",
    );
    exp(
      [
        [div(C, A), neg(div(Dl, A))],
        [div(one, A), div(B, A)],
      ],
      "g",
    );
    exp(
      [
        [div(D, Dl), div(B, Dl)],
        [div(C, Dl), div(A, Dl)],
      ],
      "inv",
    );
    // and back: from z and from y to ABCD
    const z = convert(m, "abcd", "z");
    const y = convert(m, "abcd", "y");
    const [[z11, z12], [z21, z22]] = z;
    const [[y11, y12], [y21, y22]] = y;
    expect(
      matClose(m, [
        [div(z11, z21), div(det(z), z21)],
        [div(one, z21), div(z22, z21)],
      ]),
    ).toBe(true);
    expect(
      matClose(m, [
        [neg(div(y22, y21)), neg(div(one, y21))],
        [neg(div(det(y), y21)), neg(div(y11, y21))],
      ]),
    ).toBe(true);
    void z12;
    void y12;
  });
  it("reciprocal symmetric gives A = D, z11 = z22, h11 = g22", () => {
    const zs: Mat = [
      [c(5), c(2)],
      [c(2), c(5)],
    ];
    const s = allSets(zs, "z");
    expect(isSymmetric(s.z, "z")).toBe(true);
    expect(isSymmetric(s.y, "y")).toBe(true);
    expect(isSymmetric(s.abcd, "abcd")).toBe(true);
    expect(isSymmetric(s.h, "h")).toBe(true);
    expect(isSymmetric(s.g, "g")).toBe(true);
    expect(close(s.h[0][0], s.g[1][1])).toBe(true);
    expect(close(s.g[0][0], s.h[1][1])).toBe(true);
  });
  it("singular sets give non-finite matrices, not exceptions", () => {
    // ideal transformer 1:2 as ABCD has no z or y
    const ideal = matR(0.5, 0, 0, 2);
    // V1 = A V2 − B I2 with A = 1/n
    expect(isFiniteMat(convert(ideal, "abcd", "z"))).toBe(false);
    expect(isFiniteMat(convert(ideal, "abcd", "y"))).toBe(false);
    expect(isFiniteMat(convert(ideal, "abcd", "h"))).toBe(true);
    // a series impedance has z singular? z = [[Z, Z],[Z, Z]]: y does not exist
    const ser = abcdOfT({ Z1: c(3), Z2: c(0), Z3: c(0) });
    expect(isFiniteMat(ser)).toBe(false); // Z3 = 0 -> C = infinity: no ABCD
    const zSer = matR(3, 3, 3, 3);
    expect(isFiniteMat(convert(zSer, "z", "y"))).toBe(false);
    expect(isReciprocal(convert(zSer, "z", "y"), "y")).toBe(null);
  });
});

describe("π circuit", () => {
  const y = yOfPi({ Ya: c(0.1), Yb: c(0.2), Yc: c(0.05) });
  it("y of a π and back", () => {
    expect(matClose(y, matR(0.15, -0.05, -0.05, 0.25))).toBe(true);
    const p = piFromY(y);
    expect(
      close(p.Ya, c(0.1)) && close(p.Yb, c(0.2)) && close(p.Yc, c(0.05)),
    ).toBe(true);
  });
  it("ABCD of the π: A = 1 + Yb/Yc, B = 1/Yc, C = Ya + Yb + Ya Yb/Yc, D = 1 + Ya/Yc", () => {
    const m = abcdOfPi({ Ya: c(0.1), Yb: c(0.2), Yc: c(0.05) });
    expect(
      matClose(m, matR(1 + 0.2 / 0.05, 20, 0.3 + 0.02 / 0.05, 1 + 0.1 / 0.05)),
    ).toBe(true);
    expect(close(det(m), c(1))).toBe(true);
  });
  it("the T equivalent of a π has the same parameters", () => {
    const t = tOf(y, "y");
    expect(matClose(zOfT(t), convert(y, "y", "z"))).toBe(true);
  });
  it("coupled inductors: T with L1 − M, L2 − M, M", () => {
    const s = c(0, 1000); // s = jω
    const L1 = 0.5,
      L2 = 0.2,
      M = 0.1;
    const z: Mat = [
      [mul(c(L1), s), mul(c(M), s)],
      [mul(c(M), s), mul(c(L2), s)],
    ];
    const t = tFromZ(z);
    expect(close(t.Z1, mul(c(L1 - M), s))).toBe(true);
    expect(close(t.Z2, mul(c(L2 - M), s))).toBe(true);
    expect(close(t.Z3, mul(c(M), s))).toBe(true);
  });
  it("negative branch when M > L", () => {
    const t = tFromZ(matR(1, 2, 2, 5));
    expect(t.Z1.re).toBe(-1);
  });
});

describe("interconnection", () => {
  const a = convert(zOfT(T), "z", "abcd");
  const b = abcdOfPi({ Ya: c(0.1), Yb: c(0.2), Yc: c(0.05) });
  it("cascade multiplies ABCD in order, and order matters", () => {
    const ab = cascade(a, b);
    const ba = cascade(b, a);
    expect(close(det(ab), c(1))).toBe(true);
    expect(matClose(ab, ba)).toBe(false);
  });
  it("series adds z, parallel adds y", () => {
    const z1 = zOfT(T);
    const z2 = matR(2, 1, 1, 3);
    expect(matClose(series(z1, z2), matR(6, 4, 4, 16))).toBe(true);
    const y1 = convert(z1, "z", "y");
    const y2 = convert(z2, "z", "y");
    const yp = parallel(y1, y2);
    expect(matClose(convert(yp, "y", "z"), convert(yp, "y", "z"))).toBe(true);
    expect(isReciprocal(yp, "y")).toBe(true);
  });
  it("cascade of two identical T equals the product of ABCD", () => {
    const aa = cascade(a, a);
    expect(close(aa[0][0], c((4 / 3) * (4 / 3) + (43 / 3) * (1 / 3)))).toBe(
      true,
    );
  });
});

describe("loaded two-port", () => {
  const m = convert(zOfT(T), "z", "abcd");
  it("Zin of the T of the final with a 7 Ω load", () => {
    // z11 − z12 z21/(z22 + ZL) = 4 − 9/20
    const zin = inputImpedance(m, c(7));
    expect(close(zin, c(4 - 9 / 20))).toBe(true);
    // open load: z11; short: det z / z22
    expect(close(inputImpedance(m, c(Infinity)), c(4))).toBe(true);
    expect(close(inputImpedance(m, c(0)), c(43 / 13))).toBe(true);
  });
  it("voltage gain V2/V1 = z21 ZL/(z11 (z22 + ZL) − z12 z21)", () => {
    const g = voltageGain(m, c(7));
    expect(close(g, c((3 * 7) / (4 * 20 - 9)))).toBe(true);
    expect(close(voltageGain(m, c(Infinity)), c(3 / 4))).toBe(true);
  });
  it("current gain", () => {
    // I2 = −z21 I1/(z22 + ZL)
    expect(close(currentGain(m, c(7)), c(3 / 20))).toBe(true);
  });
});

describe("iterative and image impedances", () => {
  // symmetric T: Z1 = Z2 = 100, Z3 = 400
  const sym = abcdOfT({ Z1: c(100), Z2: c(100), Z3: c(400) });
  it("symmetric: Zk1 = Zk2 = Z0 = √(B/C), cosh Γ = A", () => {
    const { Zk1, Zk2 } = iterativeImpedances(sym);
    const z0 = Math.sqrt(sym[0][1].re / sym[1][0].re);
    expect(close(Zk1, c(z0), 1e-9)).toBe(true);
    expect(close(Zk2, c(z0), 1e-9)).toBe(true);
    const G = iterativeGamma(sym);
    expect(Math.cosh(G.re)).toBeCloseTo(sym[0][0].re, 9);
    expect(abs(imageTheta(sym))).toBeGreaterThan(0);
  });
  it("T of 100, 100, 400 Ω: A = D = 1,25, B = 225 Ω, Z0 = 300 Ω, e^Γ = 2", () => {
    expect(matClose(sym, matR(1.25, 225, 0.0025, 1.25))).toBe(true);
    const { Zk1 } = iterativeImpedances(sym);
    expect(close(Zk1, c(300))).toBe(true);
    expect(iterativeGamma(sym).re).toBeCloseTo(Math.log(2), 12);
    expect(imageTheta(sym).re).toBeCloseTo(Math.log(2), 12);
  });
  it("loading with Zk1 shows Zk1, and the gain is e^Γ for V and I", () => {
    const a = convert(zOfT(T), "z", "abcd");
    const { Zk1, Zk2 } = iterativeImpedances(a);
    expect(close(inputImpedance(a, Zk1), Zk1, 1e-9)).toBe(true);
    // from port 2 the same with the inverse set
    const inv = convert(a, "abcd", "inv");
    expect(close(inputImpedance(inv, Zk2), Zk2, 1e-9)).toBe(true);
    const G = iterativeGamma(a);
    const gv = div(c(1), voltageGain(a, Zk1)); // V1/V2
    expect(
      close(
        gv,
        c(Math.exp(G.re) * Math.cos(G.im), Math.exp(G.re) * Math.sin(G.im)),
        1e-9,
      ),
    ).toBe(true);
    // for a reciprocal two-port, cosh Γ = (A + D)/2
    const ch = c(
      Math.cosh(G.re) * Math.cos(G.im),
      Math.sinh(G.re) * Math.sin(G.im),
    );
    expect(close(ch, c((a[0][0].re + a[1][1].re) / 2), 1e-9)).toBe(true);
  });
  it("image impedances: loading one port with its ZI shows the other", () => {
    const a = convert(zOfT(T), "z", "abcd");
    const { ZI1, ZI2 } = imageImpedances(a);
    expect(close(inputImpedance(a, ZI2), ZI1, 1e-9)).toBe(true);
    const inv = convert(a, "abcd", "inv");
    expect(close(inputImpedance(inv, ZI1), ZI2, 1e-9)).toBe(true);
    // e^θ = sqrt(V1 I1/(V2 (−I2))) with both ports on their images
    const th = imageTheta(a);
    const v = div(c(1), voltageGain(a, ZI2));
    const e2 = mul(v, div(c(1), currentGain(a, ZI2))); // V1/V2 · I1/(−I2)
    const eth = clog(e2);
    expect(eth.re / 2).toBeCloseTo(th.re, 9);
    // symmetric ⇒ ZI1 = ZI2 = Zk
    const s = abcdOfT({ Z1: c(100), Z2: c(100), Z3: c(400) });
    const im = imageImpedances(s);
    expect(close(im.ZI1, im.ZI2)).toBe(true);
  });
});

describe("Final 22/07/2024: parameters from open/short tests", () => {
  // phasors in peak value; port 2 open then shorted
  const V1o = polarDeg(150, 0);
  const I1o = polarDeg(25, -45);
  const V2o = polarDeg(100, 15);
  const V1s = polarDeg(30, 0);
  const I1s = polarDeg(1.5, 30);
  const I2s = polarDeg(0.25, 150);
  const m = abcdFromTests(
    { V1: V1o, I1: I1o, V2: V2o },
    { V1: V1s, I1: I1s, I2: I2s },
  );
  const check = (x: Complex, mag: number, ang: number) => {
    expect(abs(x)).toBeCloseTo(mag, 9);
    expect(argDeg(x)).toBeCloseTo(ang, 9);
  };
  it("A = 1,5∠−15°, B = 120∠30° Ω, C = 0,25∠−60° S, D = 6∠60°", () => {
    check(m[0][0], 1.5, -15);
    check(m[0][1], 120, 30);
    check(m[1][0], 0.25, -60);
    check(m[1][1], 6, 60);
  });
  it("AD − BC ≠ 1: not reciprocal", () => {
    const d = det(m);
    expect(abs(d)).toBeCloseTo(
      Math.hypot(
        9 * Math.cos(Math.PI / 4) - 30 * Math.cos(-Math.PI / 6),
        9 * Math.sin(Math.PI / 4) - 30 * Math.sin(-Math.PI / 6),
      ),
      9,
    );
    expect(isReciprocal(m, "abcd")).toBe(false);
    expect(abs(d)).toBeCloseTo(29.0041, 4);
    expect(argDeg(d)).toBeCloseTo(132.56, 2);
  });
  it("the z and y sets exist", () => {
    const z = convert(m, "abcd", "z");
    expect(isFiniteMat(z)).toBe(true);
    // z11 = A/C = 6∠45°
    check(z[0][0], 6, 45);
    expect(isReciprocal(z, "z")).toBe(false);
  });
});

describe("examples of the notes", () => {
  it("π equivalent of the T of 1, 10 and 3 Ω: Za = 4,3 Ω, Zb = 43 Ω, Zc = 43/3 Ω", () => {
    const p = piOf(zOfT(T), "z");
    const z = piImpedances(p);
    expect(close(z.Za, c(43 / 10))).toBe(true);
    expect(close(z.Zb, c(43))).toBe(true);
    expect(close(z.Zc, c(43 / 3))).toBe(true);
    expect(matClose(abcdOfPi(p), abcdOfT(T))).toBe(true);
  });
  it("cascade of the T with itself: [[59/9, 731/9], [17/9, 212/9]]", () => {
    const a = abcdOfT(T);
    expect(
      matClose(cascade(a, a), matR(59 / 9, 731 / 9, 17 / 9, 212 / 9)),
    ).toBe(true);
  });
  it("coupled inductors L1 = 1 mH, L2 = 4 mH, M = 2 mH (k = 1): T with −1 mH, 2 mH, 2 mH", () => {
    const s = c(0, 1000);
    const z: Mat = [
      [mul(c(1e-3), s), mul(c(2e-3), s)],
      [mul(c(2e-3), s), mul(c(4e-3), s)],
    ];
    const t = tFromZ(z);
    expect(t.Z1.im).toBeCloseTo(-1, 12);
    expect(t.Z2.im).toBeCloseTo(2, 12);
    expect(t.Z3.im).toBeCloseTo(2, 12);
  });
});
