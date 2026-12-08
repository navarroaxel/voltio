import { describe, expect, it } from "vitest";
import {
  evalTime,
  finalValue,
  initialValue,
  inverseLaplace,
  inverseToTex,
  parseCoeffs,
  polyDivide,
  polyRoots,
  polyToTex,
} from "./laplace";

const near = (a: number, b: number, tol = 1e-6) =>
  expect(Math.abs(a - b)).toBeLessThan(tol);

describe("polyRoots", () => {
  it("finds real, complex and repeated roots", () => {
    const r = polyRoots([1, 6, 11, 6]); // (s+1)(s+2)(s+3)
    expect(
      r
        .map((z) => z.re)
        .sort((a, b) => a - b)
        .map((x) => Math.round(x * 1e6) / 1e6),
    ).toEqual([-3, -2, -1]);
    const q = polyRoots([1, 4, 5, 2, 0]); // s(s+1)^2 (s+2)? = s^4+4s^3+5s^2+2s
    expect(q.length).toBe(4);
  });
  it("handles degree 5", () => {
    const r = polyRoots([1, 15, 85, 225, 274, 120]); // (s+1)..(s+5)
    const re = r.map((z) => z.re).sort((a, b) => a - b);
    re.forEach((x, i) => near(x, -5 + i, 1e-6));
  });
});

describe("inverseLaplace", () => {
  it("10/(s(s+2)) = 5(1 - e^{-2t})", () => {
    const inv = inverseLaplace([10], [1, 2, 0]);
    for (const t of [0, 0.1, 0.5, 2])
      near(evalTime(inv, t), 5 * (1 - Math.exp(-2 * t)));
  });
  it("(s+10)/(s(s+20)(s+30)) (course example)", () => {
    const inv = inverseLaplace([1, 10], [1, 50, 600, 0]);
    const f = (t: number) =>
      1 / 60 + Math.exp(-20 * t) / 20 - Math.exp(-30 * t) / 15;
    for (const t of [0, 0.01, 0.05, 0.3]) near(evalTime(inv, t), f(t));
  });
  it("complex poles: 100/(s(s^2+4s+100))", () => {
    const inv = inverseLaplace([100], [1, 4, 100, 0]);
    const w = Math.sqrt(96);
    const f = (t: number) =>
      1 - Math.exp(-2 * t) * (Math.cos(w * t) + (2 / w) * Math.sin(w * t));
    for (const t of [0, 0.02, 0.1, 0.5]) near(evalTime(inv, t), f(t));
  });
  it("repeated pole: (s+3)/((s+1)^2 (s+2))", () => {
    // = -1/(s+1) ... verify by partial fractions: A/(s+1)+B/(s+1)^2+C/(s+2)
    // B = 2/1 = 2; C = 1/1 = 1; A = -1
    const inv = inverseLaplace([1, 3], polyMulTest([1, 2, 1], [1, 2]));
    const f = (t: number) =>
      -Math.exp(-t) + 2 * t * Math.exp(-t) + Math.exp(-2 * t);
    for (const t of [0, 0.3, 1, 3]) near(evalTime(inv, t), f(t), 1e-7);
    expect(inv.poles.map((p) => p.mult).sort()).toEqual([1, 2]);
  });
  it("triple pole 1/(s+1)^3 = t^2 e^{-t}/2", () => {
    const inv = inverseLaplace([1], [1, 3, 3, 1]);
    for (const t of [0.5, 1, 2])
      near(evalTime(inv, t), (t * t * Math.exp(-t)) / 2, 1e-7);
  });
  it("pure oscillation: w/(s^2+w^2)", () => {
    const inv = inverseLaplace([3], [1, 0, 9]);
    for (const t of [0.2, 1]) near(evalTime(inv, t), Math.sin(3 * t), 1e-9);
  });
  it("improper fraction gives impulses + proper part", () => {
    // (s^2+3s+3)/(s^2+3s+2) = 1 + 1/((s+1)(s+2)) -> δ(t) + e^{-t} - e^{-2t}
    const inv = inverseLaplace([1, 3, 3], [1, 3, 2]);
    expect(inv.impulses).toEqual([{ order: 0, coef: 1 }]);
    near(evalTime(inv, 1), Math.exp(-1) - Math.exp(-2), 1e-9);
  });
  it("typesets", () => {
    expect(inverseToTex(inverseLaplace([10], [1, 2, 0]))).toBe(
      "f(t)=\\left(5-5e^{-2t}\\right)u(t)",
    );
    expect(polyToTex([1, -2, 0, 3.5])).toBe("s^{3}-2s^{2}+3{,}5");
  });
});

function polyMulTest(a: number[], b: number[]) {
  const r = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)));
  return r;
}

describe("value theorems", () => {
  it("final value", () => {
    expect(finalValue([10], [1, 2, 0])).toEqual({ exists: true, value: 5 });
    const fv = finalValue([1, 10], [1, 50, 600, 0]);
    expect(fv.exists && Math.abs(fv.value - 1 / 60) < 1e-12).toBe(true);
    expect(finalValue([1], [1, 0, 1])).toEqual({
      exists: false,
      reason: "oscillating",
    });
    expect(finalValue([1], [1, -1])).toEqual({
      exists: false,
      reason: "unstable",
    });
    expect(finalValue([1], [1, 3, 2])).toEqual({ exists: true, value: 0 });
  });
  it("initial value", () => {
    expect(initialValue([10], [1, 2, 0])).toBe(0);
    expect(initialValue([2, 1], [1, 3, 2])).toBe(2);
    expect(initialValue([1, 3, 3], [1, 3, 2])).toBe(1);
    expect(initialValue([1, 0, 0], [1, 1])).toBeNull();
  });
});

describe("parseCoeffs", () => {
  it("accepts spaces, semicolons, commas and decimal commas", () => {
    expect(parseCoeffs("1 3 2")).toEqual([1, 3, 2]);
    expect(parseCoeffs("1; 3; 2")).toEqual([1, 3, 2]);
    expect(parseCoeffs("1, 3, 2")).toEqual([1, 3, 2]);
    expect(parseCoeffs("0,5 2")).toEqual([0.5, 2]);
    expect(parseCoeffs("1 x")).toBeNull();
    expect(parseCoeffs("  ")).toBeNull();
  });
  it("polyDivide", () => {
    const { q, r } = polyDivide([1, 3, 3], [1, 3, 2]);
    expect(q).toEqual([1]);
    expect(r).toEqual([1]);
  });
});
