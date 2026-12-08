import { describe, expect, it } from "vitest";
import { evalTime, inverseLaplace, inverseToTex } from "./laplace";
import { overshoot, rlcSine, rlcStep, seriesRoots } from "./transient";

const near = (a: number, b: number, tol = 1e-3) =>
  expect(Math.abs(a - b)).toBeLessThan(tol);

describe("numbers quoted in the notes", () => {
  it("source-free discharge, L = 0.1 H, C = 10 µF, u0 = 100 V", () => {
    const L = 0.1,
      C = 10e-6;
    const o = seriesRoots(300, L, C);
    near(o.p1.re, -381.966, 1e-3);
    near(o.p2.re, -2618.034, 1e-3);
    const A1 = (0 - o.p2.re * 100) / (o.p1.re - o.p2.re);
    near(A1, 117.082, 1e-3);
    near(100 - A1, -17.082, 1e-3);
    const u = rlcStep({ R: 300, L, C, u0: 100 }).uC;
    near(
      u(0.001),
      A1 * Math.exp(o.p1.re * 0.001) + (100 - A1) * Math.exp(o.p2.re * 0.001),
      1e-9,
    );
    const cr = rlcStep({ R: 200, L, C, u0: 100 }).uC;
    near(cr(0.001), 100 * (1 + 1) * Math.exp(-1), 1e-9);
    const w = Math.sqrt(960000);
    near(200 / w, 0.2041, 1e-4);
    near(100 * Math.hypot(1, 200 / w), 102.06, 1e-2);
    near((Math.atan(200 / w) * 180) / Math.PI, 11.54, 1e-2);
  });
  it("step from rest, R = 40", () => {
    const s = rlcStep({ R: 40, L: 0.1, C: 10e-6, Vs: 50 });
    near(overshoot(seriesRoots(40, 0.1, 10e-6)) * 100, 52.66, 1e-2);
    const tp = Math.PI / Math.sqrt(960000);
    near(tp * 1000, 3.206, 1e-3);
    near(s.uC(tp), 76.331, 1e-3);
    near(50 / (Math.sqrt(960000) * 0.1), 0.5103, 1e-4);
    near(
      s.i(0.001),
      0.5103 * Math.exp(-0.2) * Math.sin(Math.sqrt(960000) * 0.001),
      1e-4,
    );
  });
  it("sinusoidal at resonance", () => {
    const s = rlcSine({
      R: 40,
      L: 0.1,
      C: 10e-6,
      Vm: 100,
      omega: 1000,
      theta: 0,
    });
    near(s.steady.uCAmp, 250, 1e-9);
    let mx = 0;
    for (let t = 0; t < 0.1; t += 1e-5) mx = Math.max(mx, Math.abs(s.uC(t)));
    expect(mx).toBeGreaterThan(0);
  });
  it("laplace example uC", () => {
    const inv = inverseLaplace([10, 24000, 5e7], [1, 400, 1e6, 0]);
    const s = rlcStep({ R: 40, L: 0.1, C: 10e-6, Vs: 50, i0: 0.2, u0: 10 });
    for (const t of [0, 0.001, 0.005]) near(evalTime(inv, t), s.uC(t), 1e-6);
    expect(inverseToTex(inv)).toBeTruthy();
  });
  it("laplace table pairs", () => {
    const a = 2,
      w = 3;
    const f1 = inverseLaplace([w], [1, 2 * a, a * a + w * w]);
    near(evalTime(f1, 0.4), Math.exp(-a * 0.4) * Math.sin(w * 0.4), 1e-9);
    const f2 = inverseLaplace([1, a], [1, 2 * a, a * a + w * w]);
    near(evalTime(f2, 0.4), Math.exp(-a * 0.4) * Math.cos(w * 0.4), 1e-9);
    const f3 = inverseLaplace([1], [1, 2 * a, a * a]);
    near(evalTime(f3, 0.4), 0.4 * Math.exp(-a * 0.4), 1e-9);
    const f4 = inverseLaplace([a], [1, a, 0]);
    near(evalTime(f4, 0.4), 1 - Math.exp(-a * 0.4), 1e-9);
  });
});
