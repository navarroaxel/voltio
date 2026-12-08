import { describe, expect, it } from "vitest";
import { evalTime, inverseLaplace } from "./laplace";
import {
  fractionAfter,
  firstOrder,
  rCritParallel,
  rCritSeries,
  rcSine,
  rlSine,
  rlcSine,
  rlcStep,
  secondOrderExp,
  seriesRoots,
  timeToReach,
  overshoot,
} from "./transient";

const near = (a: number, b: number, tol = 1e-6) =>
  expect(Math.abs(a - b)).toBeLessThan(tol);

/** RK4 for the series RLC state (i, uC) driven by v(t). */
function rk4(
  R: number,
  L: number,
  C: number,
  v: (t: number) => number,
  i0: number,
  u0: number,
  T: number,
  n = 20000,
) {
  const f = (t: number, x: [number, number]): [number, number] => [
    (v(t) - R * x[0] - x[1]) / L,
    x[0] / C,
  ];
  let x: [number, number] = [i0, u0];
  const h = T / n;
  for (let k = 0; k < n; k++) {
    const t = k * h;
    const k1 = f(t, x);
    const k2 = f(t + h / 2, [x[0] + (h / 2) * k1[0], x[1] + (h / 2) * k1[1]]);
    const k3 = f(t + h / 2, [x[0] + (h / 2) * k2[0], x[1] + (h / 2) * k2[1]]);
    const k4 = f(t + h, [x[0] + h * k3[0], x[1] + h * k3[1]]);
    x = [
      x[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      x[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    ];
  }
  return x;
}

describe("first order", () => {
  it("63.2 % at τ and 99.3 % at 5τ", () => {
    near(fractionAfter(1), 0.6321205588, 1e-9);
    near(fractionAfter(5), 0.993262053, 1e-9);
  });
  it("RC discharge example: 10 µF at 100 V through 2 kΩ", () => {
    const tau = 2000 * 10e-6;
    near(tau, 0.02, 1e-12);
    near(timeToReach(100, 0, tau, 10), tau * Math.log(10), 1e-12);
    near(timeToReach(100, 0, tau, 10) * 1000, 46.0517, 1e-3);
    near(0.5 * 10e-6 * 100 ** 2, 0.05, 1e-12);
  });
  it("RL step through Thévenin: 24 V, 12 Ω and 6 Ω, L = 0.4 H", () => {
    const Vth = (24 * 6) / (12 + 6);
    const Rth = (12 * 6) / (12 + 6);
    near(Vth, 8);
    near(Rth, 4);
    near(Vth / Rth, 2);
    near(24 / 12, 2); // inductor = short at t = ∞: all the current through R1
    near(0.4 / Rth, 0.1);
    near(firstOrder(0, Vth / Rth, 0.1, 0.1), 2 * (1 - Math.exp(-1)));
  });
  it("RC step with initial charge: 20 V → 100 V, 1 kΩ, 2 µF", () => {
    const tau = 1000 * 2e-6;
    near(timeToReach(20, 100, tau, 90) * 1000, 4.1589, 1e-3);
    near(firstOrder(20, 100, tau, 0), 20);
  });
  it("sinusoidal RL: no transient when θ = φ, maximum when θ − φ = ±90°", () => {
    const r = rlSine({ R: 10, L: 0.05, Vm: 100, omega: 1000, theta: 0 });
    near(r.steadyAmp, 100 / Math.hypot(10, 50));
    near((r.phi * 180) / Math.PI, 78.6901, 1e-3);
    near(r.tau, 0.005, 1e-12);
    const good = rlSine({ R: 10, L: 0.05, Vm: 100, omega: 1000, theta: r.phi });
    for (const t of [0, 0.001, 0.01])
      near(good.i(t), good.steadyAmp * Math.sin(1000 * t), 1e-9);
    const bad = rlSine({
      R: 10,
      L: 0.05,
      Vm: 100,
      omega: 1000,
      theta: r.phi - Math.PI / 2,
    });
    near(bad.i(0), 0, 1e-12);
    // transient term equals the steady amplitude
    near(
      bad.i(0.0001) - bad.steadyAmp * Math.sin(1000 * 0.0001 - Math.PI / 2),
      bad.steadyAmp * Math.exp(-0.0001 / 0.005),
      1e-9,
    );
  });
  it("sinusoidal RC satisfies the differential equation at t = 0", () => {
    const p = { R: 1000, C: 1e-6, Vm: 10, omega: 2000, theta: 0.3, u0: 2 };
    const r = rcSine(p);
    const h = 1e-8;
    const du = (r.u(h) - r.u(0)) / h;
    near(p.R * p.C * du + r.u(0), p.Vm * Math.sin(p.theta), 1e-4);
  });
});

describe("series RLC", () => {
  const R = 40,
    L = 0.1,
    C = 10e-6;
  it("roots and critical resistances", () => {
    const r = seriesRoots(R, L, C);
    near(r.alpha, 200);
    near(r.omega0, 1000);
    near(r.delta, 0.2);
    expect(r.damping).toBe("under");
    near(r.omegaD, Math.sqrt(1e6 - 4e4), 1e-9);
    near(rCritSeries(L, C), 200);
    near(rCritParallel(L, C), 50);
    expect(seriesRoots(200, L, C).damping).toBe("critical");
    expect(seriesRoots(300, L, C).damping).toBe("over");
    near(seriesRoots(300, L, C).p1.re, -1500 + Math.sqrt(1250000), 1e-9);
    near(overshoot(r), Math.exp((-Math.PI * 200) / Math.sqrt(960000)), 1e-12);
  });
  for (const Rv of [40, 200, 300, 0]) {
    it(`step with initial conditions matches RK4 (R = ${Rv})`, () => {
      const s = rlcStep({ R: Rv, L, C, Vs: 50, i0: 0.2, u0: 10 });
      for (const t of [0.0005, 0.002, 0.01]) {
        const x = rk4(Rv, L, C, () => 50, 0.2, 10, t);
        near(s.i(t), x[0], 1e-6);
        near(s.uC(t), x[1], 1e-5);
      }
      near(s.i(0), 0.2, 1e-12);
      near(s.uC(0), 10, 1e-12);
    });
  }
  it("source-free discharge, R = 40: u_C = 100 e^{-200t}(cos ωd t + (α/ωd) sin ωd t)", () => {
    const s = rlcStep({ R, L, C, u0: 100 });
    const w = Math.sqrt(960000);
    for (const t of [0.001, 0.003])
      near(
        s.uC(t),
        100 *
          Math.exp(-200 * t) *
          (Math.cos(w * t) + (200 / w) * Math.sin(w * t)),
        1e-9,
      );
  });
  it("sinusoidal forced response matches RK4", () => {
    const p = { R, L, C, Vm: 100, omega: 800, theta: 0.5, i0: 0.1, u0: -5 };
    const s = rlcSine(p);
    for (const t of [0.0007, 0.004, 0.02]) {
      const x = rk4(
        R,
        L,
        C,
        (tt) => p.Vm * Math.sin(p.omega * tt + p.theta),
        p.i0,
        p.u0,
        t,
      );
      near(s.i(t), x[0], 1e-6);
      near(s.uC(t), x[1], 1e-5);
    }
  });
  it("at resonance the capacitor voltage is Q times the source", () => {
    const s = rlcSine({ R, L, C, Vm: 100, omega: 1000, theta: 0 });
    near(s.steady.iAmp, 2.5, 1e-9);
    near(s.steady.uCAmp, 250, 1e-9);
  });
});

describe("course exercise: two-storage circuit (EII_RTCL_Cl 4)", () => {
  // v'' + 7 v' + 10 v = v_f' + 6 v_f, v_f = 6 e^{-3t}, v(0) = 6, v'(0) = -4
  it("v = 44/3 e^{-2t} + 1/3 e^{-5t} - 9 e^{-3t}", () => {
    // right side: (s + 6) v_f with s = -3 → 3·6 e^{-3t} = 18 e^{-3t}
    const sol = secondOrderExp({ a1: 7, a0: 10, k: 18, s: -3, y0: 6, dy0: -4 });
    near(sol.forcedGain, -9, 1e-12);
    for (const t of [0, 0.2, 1, 2]) {
      near(
        sol.y(t),
        (44 / 3) * Math.exp(-2 * t) +
          (1 / 3) * Math.exp(-5 * t) -
          9 * Math.exp(-3 * t),
        1e-12,
      );
    }
    near(44 / 3 + 1 / 3 - 9, 6, 1e-12);
  });
  it("agrees with the Laplace inverse of the circuit equation", () => {
    // (s²+7s+10)V = 6(s+6)/(s+3) + 6s + 32  →  V = (6s²+56s+132)/((s+3)(s²+7s+10))
    const inv = inverseLaplace([6, 56, 132], [1, 10, 31, 30]);
    for (const t of [0, 0.3, 1]) {
      near(
        evalTime(inv, t),
        (44 / 3) * Math.exp(-2 * t) +
          (1 / 3) * Math.exp(-5 * t) -
          9 * Math.exp(-3 * t),
        1e-9,
      );
    }
  });
});

describe("two capacitors through a resistor (final exam 22/07/2024)", () => {
  const C1 = 1e-6,
    C2 = 2e-6,
    R = 75,
    V1 = 100,
    V2 = 25;
  const Ceq = (C1 * C2) / (C1 + C2);
  const tau = R * Ceq;
  const i = (t: number) => ((V1 - V2) / R) * Math.exp(-t / tau);
  it("numbers", () => {
    near(Ceq, (2 / 3) * 1e-6, 1e-15);
    near(tau, 50e-6, 1e-15);
    near(i(0), 1, 1e-12);
    const Vf = (C1 * V1 + C2 * V2) / (C1 + C2);
    near(Vf, 50, 1e-9);
    // u_C1 = 50 + 50 e^{-t/τ}; u_C2 = 50 − 25 e^{-t/τ}
    near(V1 - Vf, 50, 1e-9);
    near(Vf - V2, 25, 1e-9);
  });
  it("matches a direct integration of the loop", () => {
    // du1/dt = -i/C1, du2/dt = +i/C2, i = (u1 - u2)/R
    let u1 = V1,
      u2 = V2;
    const h = 1e-9;
    const T = 100e-6;
    for (let k = 0; k < T / h; k++) {
      const cur = (u1 - u2) / R;
      u1 -= (cur / C1) * h;
      u2 += (cur / C2) * h;
    }
    near(u1, 50 + 50 * Math.exp(-T / tau), 1e-3);
    near(u2, 50 - 25 * Math.exp(-T / tau), 1e-3);
    near((u1 - u2) / R, i(T), 1e-5);
  });
  it("energy: dissipated = lost from the capacitors", () => {
    const E0 = 0.5 * C1 * V1 ** 2 + 0.5 * C2 * V2 ** 2;
    const Ef = 0.5 * (C1 + C2) * 50 ** 2;
    near(E0 * 1e6, 5625, 1e-6);
    near(Ef * 1e6, 3750, 1e-6);
    near(((R * tau) / 2) * 1e6, 1875, 1e-6);
    near((E0 - Ef) * 1e6, 1875, 1e-6);
  });
});

describe("Laplace vs time domain (series RLC with stored energy)", () => {
  it("I(s) = (0.2 s + 400)/(s² + 400 s + 10⁶) reproduces rlcStep", () => {
    const inv = inverseLaplace([0.2, 400], [1, 400, 1e6]);
    const s = rlcStep({ R: 40, L: 0.1, C: 10e-6, Vs: 50, i0: 0.2, u0: 10 });
    for (const t of [0, 0.0004, 0.002, 0.01])
      near(evalTime(inv, t), s.i(t), 1e-9);
    // di/dt(0+) = (Vs - u0 - R i0)/L = 320 A/s
    const h = 1e-9;
    near((s.i(h) - s.i(0)) / h, 320, 1e-2);
  });
});
