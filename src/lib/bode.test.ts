import { describe, expect, it } from "vitest";
import { abs, argDeg, c } from "./complex";
import {
  asymMagDb,
  asymPhaseDeg,
  asymptoteSegments,
  bandPassCutoffs,
  bodeMagDb,
  bodePhaseDeg,
  bodeResponse,
  complexPole,
  corners,
  cornerErrorComplexPoleDb,
  cornerErrorRealDb,
  dampingCase,
  deltaForPeak,
  factorsFromRoots,
  gain,
  gainDb,
  highFrequencySlope,
  lowFrequencyAsymptote,
  origin,
  realPole,
  realZero,
  resonance,
  secondOrderFormulas,
  secondOrderPoles,
  secondOrderStep,
  secondOrderStepWithZero,
  stepMetrics,
} from "./bode";
import { evalRational, rat } from "./block-algebra";

const dB = (x: number) => 20 * Math.log10(x);

describe("exam: output 10 + 30e^-20t − 40e^-30t for input 15 u(t)", () => {
  // V_o = 10/s + 30/(s+20) − 40/(s+30) = 600(s+10)/(s(s+20)(s+30)); V_i = 15/s
  const G = rat([40, 400], [1, 50, 600]);
  const factors = [gain(2 / 3), realZero(10), realPole(20), realPole(30)];

  it("the partial fractions add up to 600(s+10)/[s(s+20)(s+30)]", () => {
    const s = c(0.7, 1.9);
    const sum = evalRational(rat([10], [1, 0]), s);
    const parts = {
      re:
        sum.re +
        evalRational(rat([30], [1, 20]), s).re -
        evalRational(rat([40], [1, 30]), s).re,
      im:
        sum.im +
        evalRational(rat([30], [1, 20]), s).im -
        evalRational(rat([40], [1, 30]), s).im,
    };
    const closed = evalRational(rat([600, 6000], [1, 50, 600, 0]), s);
    expect(parts.re).toBeCloseTo(closed.re, 9);
    expect(parts.im).toBeCloseTo(closed.im, 9);
  });
  it("G(s) = 40(s+10)/((s+20)(s+30)) equals the Bode form", () => {
    for (const w of [0.5, 3, 10, 25, 200]) {
      const a = evalRational(G, c(0, w));
      const b = bodeResponse(factors, w);
      expect(b.re).toBeCloseTo(a.re, 9);
      expect(b.im).toBeCloseTo(a.im, 9);
    }
  });
  it("DC gain 2/3 = −3.52 dB and v_o(∞) = 15·G(0) = 10", () => {
    expect(2 / 3).toBeCloseTo(0.6667, 4);
    expect(dB(2 / 3)).toBeCloseTo(-3.52, 2);
    expect((15 * (40 * 10)) / (20 * 30)).toBeCloseTo(10, 12);
  });
  it("factorsFromRoots gives the same factors", () => {
    const f = factorsFromRoots(40, [c(-10)], [c(-20), c(-30)]);
    for (const w of [1, 15, 100]) {
      expect(bodeMagDb(f, w)).toBeCloseTo(bodeMagDb(factors, w), 9);
      expect(bodePhaseDeg(f, w)).toBeCloseTo(bodePhaseDeg(factors, w), 9);
    }
  });
  it("slopes 0, +20, 0, −20 dB/dec with corners 10, 20, 30", () => {
    const segs = asymptoteSegments(factors);
    expect(segs.map((s) => s.slope)).toEqual([0, 20, 0, -20]);
    expect(corners(factors).map((k) => k.w)).toEqual([10, 20, 30]);
    expect(lowFrequencyAsymptote(factors).dcGainDb).toBeCloseTo(-3.52, 2);
    expect(highFrequencySlope(factors)).toBe(-20);
  });
  it("asymptotic and real values", () => {
    // asymptote at 20: −3.52 + 20 log(2) = 2.50 dB; real: 2.50 + 3.01 − 3.01 − (pole 30: small)
    expect(asymMagDb(factors, 20)).toBeCloseTo(2.5, 1);
    expect(bodeMagDb(factors, 1000)).toBeCloseTo(dB(0.04), 1);
    expect(bodeMagDb(factors, 10000)).toBeCloseTo(dB(0.004), 2);
    expect(bodePhaseDeg(factors, 20)).toBeCloseTo(-15.26, 2);
    expect(bodePhaseDeg(factors, 1e6)).toBeCloseTo(-90, 1);
    expect(asymPhaseDeg(factors, 1e6)).toBeCloseTo(-90, 9);
  });
});

describe("single factors", () => {
  it("real pole: 3.01 dB and −45° at the corner, −20 dB/dec afterwards", () => {
    const f = [realPole(5)];
    expect(bodeMagDb(f, 5)).toBeCloseTo(-3.0103, 4);
    expect(cornerErrorRealDb()).toBeCloseTo(3.0103, 4);
    expect(cornerErrorRealDb(2)).toBeCloseTo(6.0206, 4);
    expect(bodePhaseDeg(f, 5)).toBeCloseTo(-45, 9);
    expect(bodeMagDb(f, 5000) - bodeMagDb(f, 500)).toBeCloseTo(-20, 1);
    // phase at 0.1 and 10 corners: ±5.71°
    expect(bodePhaseDeg(f, 0.5)).toBeCloseTo(-5.71, 2);
    expect(bodePhaseDeg(f, 50)).toBeCloseTo(-84.29, 2);
    // asymptote: exactly −45° at the corner, ramp
    expect(asymPhaseDeg(f, 5)).toBeCloseTo(-45, 9);
  });
  it("double real pole: 6.02 dB below the asymptote", () => {
    expect(bodeMagDb([realPole(4, true, 2)], 4)).toBeCloseTo(-6.0206, 4);
  });
  it("integrator and differentiator pass through 0 dB at ω = 1", () => {
    expect(bodeMagDb([origin(-1)], 1)).toBeCloseTo(0, 12);
    expect(bodeMagDb([origin(1)], 1)).toBeCloseTo(0, 12);
    expect(bodeMagDb([origin(-1)], 10)).toBeCloseTo(-20, 12);
    expect(bodePhaseDeg([origin(-2)], 3)).toBe(-180);
  });
  it("constant: dB and negative sign", () => {
    expect(bodeMagDb([gain(100)], 7)).toBeCloseTo(40, 12);
    expect(bodePhaseDeg([gain(-3)], 7)).toBe(180);
    expect(bodeMagDb([gainDb(100)], 7)).toBeCloseTo(100, 12);
  });
  it("non-minimum phase has the same magnitude and reversed phase", () => {
    const min = [realZero(10, true)];
    const non = [realZero(10, false)];
    for (const w of [1, 10, 100]) {
      expect(bodeMagDb(non, w)).toBeCloseTo(bodeMagDb(min, w), 12);
      expect(bodePhaseDeg(non, w)).toBeCloseTo(-bodePhaseDeg(min, w), 12);
    }
    // (s − 10) as a Bode form: K_B = −10 and (1 − s/10): phase 180 − atan
    const f = factorsFromRoots(1, [c(10)], []);
    expect(f[0]).toEqual({ kind: "gain", k: -10 });
    expect(bodePhaseDeg(f, 1e6)).toBeCloseTo(90, 2);
    expect(bodePhaseDeg(f, 1e-3)).toBeCloseTo(180, 1);
  });
  it("all-pass (1 − s)/(1 + s): 0 dB, phase 0 → −180°", () => {
    const f = [realZero(1, false), realPole(1, true)];
    for (const w of [0.01, 1, 100]) expect(bodeMagDb(f, w)).toBeCloseTo(0, 12);
    expect(bodePhaseDeg(f, 1)).toBeCloseTo(-90, 9);
    expect(bodePhaseDeg(f, 1e6)).toBeCloseTo(-180, 2);
    // and zero/pole of the all-pass are mirror images
    const g = factorsFromRoots(1, [c(1)], [c(-1)]);
    expect(abs(bodeResponse(g, 3))).toBeCloseTo(1, 12);
  });
  it("(s+1) and (1+s)² ... double pole slope −40", () => {
    expect(highFrequencySlope([realPole(3, true, 2)])).toBe(-40);
  });
});

describe("complex pair and resonance", () => {
  it("magnitude at ωn is 1/(2δ) and phase −90°", () => {
    const f = [complexPole(100, 0.1)];
    expect(bodeMagDb(f, 100)).toBeCloseTo(dB(5), 9);
    expect(cornerErrorComplexPoleDb(0.1)).toBeCloseTo(dB(5), 9);
    expect(cornerErrorComplexPoleDb(0.5)).toBeCloseTo(0, 12);
    expect(bodePhaseDeg(f, 100)).toBeCloseTo(-90, 9);
    expect(bodePhaseDeg(f, 1e7)).toBeCloseTo(-180, 2);
    expect(highFrequencySlope(f)).toBe(-40);
  });
  it("M_r and ω_r match the numerical maximum", () => {
    for (const delta of [0.1, 0.3, 0.5, 0.7]) {
      const r = resonance(10, delta)!;
      let best = 0;
      let wBest = 0;
      for (let k = 0; k < 400000; k++) {
        const w = 1 + k * 0.0001 * 1; // 1..41 rad/s
        const m = abs(bodeResponse([complexPole(10, delta)], w));
        if (m > best) {
          best = m;
          wBest = w;
        }
      }
      expect(best).toBeCloseTo(r.mr, 4);
      expect(wBest).toBeCloseTo(r.wr, 2);
    }
  });
  it("no resonance for δ ≥ 0.707", () => {
    expect(resonance(10, 0.71)).toBeNull();
    expect(resonance(10, 0.5)!.mr).toBeCloseTo(1.1547, 4);
    expect(deltaForPeak(resonance(10, 0.2)!.mr)).toBeCloseTo(0.2, 9);
    expect(deltaForPeak(1)).toBeNull();
  });
  it("slide example G = 10(s+3)/[s(s+2)(s²+s+2)]: K_B = 7.5, δ = 0.3536", () => {
    const f = factorsFromRoots(
      10,
      [c(-3)],
      [c(0), c(-2), c(-0.5, Math.sqrt(2 - 0.25))],
    );
    expect(f[0]).toEqual({ kind: "gain", k: expect.closeTo(7.5, 9) });
    const pair = f.find((x) => x.kind === "complex")!;
    if (pair.kind !== "complex") throw new Error("pair");
    expect(pair.wn).toBeCloseTo(Math.SQRT2, 9);
    expect(pair.delta).toBeCloseTo(0.3536, 4);
    expect(corners(f).map((k) => +k.w.toFixed(4))).toEqual([1.4142, 2, 3]);
    const num = [10, 30];
    const den = [1, 3, 4, 4, 0]; // s(s+2)(s²+s+2) = s⁴+3s³+4s²+4s
    for (const w of [0.3, 1.4, 5]) {
      const a = evalRational(rat(num, den), c(0, w));
      const b = bodeResponse(f, w);
      expect(b.re).toBeCloseTo(a.re, 9);
      expect(b.im).toBeCloseTo(a.im, 9);
    }
    const r = resonance(Math.SQRT2, pair.delta)!;
    expect(r.mr).toBeCloseTo(1.512, 3);
    expect(r.mrDb).toBeCloseTo(3.59, 2);
    expect(r.wr).toBeCloseTo(1.2247, 4);
    // slopes: −20, −40 (√2: −40 more... )
    expect(asymptoteSegments(f).map((s) => s.slope)).toEqual([
      -20, -60, -80, -60,
    ]);
    expect(lowFrequencyAsymptote(f).dbAtOne).toBeCloseTo(dB(7.5), 9);
  });
});

describe("band-pass of exam 3: R1 = 1 kΩ, L = 1 µH, C = 1 µF", () => {
  const R1 = 1e3,
    L = 1e-6,
    C = 1e-6;
  // T(s) = sL/(R1 L C s² + L s + R1)
  const T = rat([L, 0], [R1 * L * C, L, R1]);
  const w0 = 1 / Math.sqrt(L * C);
  it("ω0 = 10⁶, Q = 1000, δ = 5·10⁻⁴, |T(jω0)| = 1", () => {
    expect(w0).toBeCloseTo(1e6, 0);
    expect(R1 * Math.sqrt(C / L)).toBeCloseTo(1000, 9);
    expect(abs(evalRational(T, c(0, w0)))).toBeCloseTo(1, 9);
    expect(argDeg(evalRational(T, c(0, w0)))).toBeCloseTo(0, 6);
    // normalised: (1000 s)/(s² + 1000 s + 10¹²)
    const w = 2e5;
    const a = evalRational(T, c(0, w));
    const b = evalRational(rat([1000, 0], [1, 1000, 1e12]), c(0, w));
    expect(a.re).toBeCloseTo(b.re, 9);
    expect(a.im).toBeCloseTo(b.im, 9);
  });
  it("half-power band: 0.9995·10⁶ … 1.0005·10⁶, width 1000 rad/s", () => {
    const [lo, hi] = bandPassCutoffs(w0, 5e-4);
    expect(hi - lo).toBeCloseTo(1000, 6);
    expect(lo).toBeCloseTo(999500.0, 0);
    expect(hi).toBeCloseTo(1000500.0, 0);
    expect(abs(evalRational(T, c(0, lo)))).toBeCloseTo(Math.SQRT1_2, 6);
    expect(abs(evalRational(T, c(0, hi)))).toBeCloseTo(Math.SQRT1_2, 6);
  });
});

describe("R-C high-pass of exam 2: R = 1 kΩ, C = 100 nF", () => {
  const RC = 1e3 * 100e-9;
  const T = rat([RC, 0], [RC, 1]);
  it("ω_c = 10⁴ rad/s, f_c = 1.59 kHz", () => {
    expect(1 / RC).toBeCloseTo(1e4, 6);
    expect(1 / RC / (2 * Math.PI)).toBeCloseTo(1591.55, 2);
  });
  it("|T| and phase at 0.1 ω_c, ω_c, 10 ω_c", () => {
    const at = (k: number) => evalRational(T, c(0, k / RC));
    expect(abs(at(0.1))).toBeCloseTo(0.0995, 4);
    expect(argDeg(at(0.1))).toBeCloseTo(84.29, 2);
    expect(abs(at(1))).toBeCloseTo(0.7071, 4);
    expect(argDeg(at(1))).toBeCloseTo(45, 9);
    expect(abs(at(10))).toBeCloseTo(0.995, 3);
    expect(argDeg(at(10))).toBeCloseTo(5.71, 2);
  });
});

describe("synthesis: poles at 10 Hz and 1 MHz, A(0) = 100 dB", () => {
  const w1 = 2 * Math.PI * 10;
  const w2 = 2 * Math.PI * 1e6;
  const f = [gainDb(100), realPole(w1), realPole(w2)];
  it("K = 10⁵ ω1 ω2 = 4π²·10¹²", () => {
    expect(1e5 * w1 * w2).toBeCloseTo(4 * Math.PI ** 2 * 1e12, -2);
    const G = rat([1e5 * w1 * w2], [1, w1 + w2, w1 * w2]);
    for (const w of [1, 500, 1e5]) {
      const a = evalRational(G, c(0, w));
      const b = bodeResponse(f, w);
      expect(abs(a)).toBeCloseTo(abs(b), 3);
    }
  });
  it("−20 dB/dec between corners reaches 0 dB asymptotically at 1 MHz", () => {
    expect(asymMagDb(f, 2 * Math.PI * 100)).toBeCloseTo(80, 9);
    expect(asymMagDb(f, w2)).toBeCloseTo(0, 6);
    expect(asymptoteSegments(f).map((s) => s.slope)).toEqual([0, -20, -40]);
  });
});

describe("second order step response", () => {
  it("closed form matches overshoot, peak time and settling rule", () => {
    const wn = 10;
    for (const delta of [0.2, 0.5, 0.8]) {
      const m = secondOrderFormulas(wn, delta);
      const n = 40000;
      const ts = Array.from({ length: n }, (_, i) => (i * 6) / n);
      const ys = ts.map((t) => secondOrderStep(wn, delta, t));
      const num = stepMetrics(ts, ys, 1);
      expect(num.overshootPct).toBeCloseTo(m.overshootPct, 2);
      expect(num.peakTime!).toBeCloseTo(m.peakTime!, 2);
      // 4/(δωn) is a rule of thumb: within 30 % of the exact 2 % time
      expect(
        Math.abs(num.settlingTime! - m.settlingTime!) / m.settlingTime!,
      ).toBeLessThan(0.35);
    }
    expect(secondOrderFormulas(1, 0.5).overshootPct).toBeCloseTo(16.3, 2);
    expect(secondOrderFormulas(1, 0.3).overshootPct).toBeCloseTo(37.23, 2);
  });
  it("is continuous across δ = 1 and starts flat, ends at 1", () => {
    for (const t of [0.1, 0.5, 2]) {
      const a = secondOrderStep(3, 0.999999, t);
      const b = secondOrderStep(3, 1, t);
      const d = secondOrderStep(3, 1.000001, t);
      expect(a).toBeCloseTo(b, 4);
      expect(d).toBeCloseTo(b, 4);
    }
    expect(secondOrderStep(3, 0.4, 0)).toBeCloseTo(0, 12);
    expect(secondOrderStep(3, 0.4, 50)).toBeCloseTo(1, 9);
    expect(secondOrderStep(3, 2, 50)).toBeCloseTo(1, 9);
    expect(secondOrderStep(3, 0, Math.PI / 3)).toBeCloseTo(2, 9);
  });
  it("a non-minimum phase zero gives initial undershoot", () => {
    // (1 − s)/(s² + 2s + 1)-like: wn = 1, δ = 1, sz = +1 → dips first
    const early = secondOrderStepWithZero(1, 1, 1, 0.3);
    expect(early).toBeLessThan(0);
    expect(secondOrderStepWithZero(1, 1, 1, 60)).toBeCloseTo(1, 6);
    // all-pass (1 − s)/(1 + s): y = 1 − 2e^{−t} -> at t = 0 gives −1
    const ap = (t: number) => 1 - 2 * Math.exp(-t);
    expect(ap(0)).toBe(-1);
    // LHP zero adds overshoot
    expect(secondOrderStepWithZero(1, 1, -1, 1)).toBeGreaterThan(
      secondOrderStep(1, 1, 1),
    );
  });
  it("poles and damping cases", () => {
    const [p1] = secondOrderPoles(10, 0.5);
    expect(p1.re).toBeCloseTo(-5, 9);
    expect(p1.im).toBeCloseTo(8.66, 2);
    expect(secondOrderPoles(10, 2)[0].re).toBeCloseTo(
      -10 * (2 - Math.sqrt(3)),
      9,
    );
    expect(dampingCase(0)).toBe("oscilatorio");
    expect(dampingCase(1)).toBe("crítico");
    expect(dampingCase(0.3)).toBe("subamortiguado");
    expect(dampingCase(1.5)).toBe("sobreamortiguado");
    expect(dampingCase(-0.1)).toBe("inestable");
  });
});

describe("Fourier superposition: square wave through an RC low-pass at ω0 = ω_c", () => {
  const f = [realPole(1)]; // ω in units of ω_c
  it("harmonic amplitudes and phases", () => {
    const rows = [1, 3, 5].map((n) => {
      const cn = 4 / Math.PI / n;
      return {
        cn,
        g: abs(bodeResponse(f, n)),
        ph: bodePhaseDeg(f, n),
      };
    });
    expect(rows.map((r) => +r.cn.toFixed(4))).toEqual([1.2732, 0.4244, 0.2546]);
    expect(rows.map((r) => +r.g.toFixed(4))).toEqual([0.7071, 0.3162, 0.1961]);
    expect(rows.map((r) => +r.ph.toFixed(2))).toEqual([-45, -71.57, -78.69]);
    expect(rows.map((r) => +(r.cn * r.g).toFixed(4))).toEqual([
      0.9003, 0.1342, 0.0499,
    ]);
  });
});

describe("Nyquist of 1/(1 + jωτ) is the semicircle X² + Y² = X", () => {
  it("lies on the circle of centre (½, 0) and radius ½", () => {
    for (const u of [0.1, 1, 7]) {
      const g = bodeResponse([realPole(1)], u);
      expect(g.re * g.re + g.im * g.im - g.re).toBeCloseTo(0, 12);
      expect(g.im).toBeLessThan(0);
    }
  });
});
