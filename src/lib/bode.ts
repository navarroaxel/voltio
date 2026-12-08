/**
 * Bode factor model.
 *
 * A transfer function in Bode form is a product of elementary factors:
 *   G(s) = K_B · s^n · ∏(1 ∓ s/w_i)^(±1) · ∏(1 + 2δ s/ωn + s²/ωn²)^(±1)
 * Each factor has its own magnitude (dB) and phase (°); because the logarithm
 * turns products into sums, the plot of G is the sum of the plots.
 *
 * Phases are the continuous (unwrapped) sum of each factor's phase, not the
 * argument of the product, so a long chain does not jump by 360°.
 */
import { ONE, abs, c, div, mul, type Complex } from "./complex";

export type Factor =
  /** constant K_B (linear, may be negative: phase 180°) */
  | { kind: "gain"; k: number }
  /** s^n at the origin: n > 0 differentiators, n < 0 integrators */
  | { kind: "origin"; n: number }
  /**
   * real root: (1 + s/w) when `minimumPhase`, (1 − s/w) otherwise (root in the
   * right half-plane). `order` is the multiplicity.
   */
  | {
      kind: "real";
      type: "zero" | "pole";
      w: number;
      minimumPhase: boolean;
      order: number;
    }
  /** pair 1 + 2δ s/ωn + s²/ωn² (δ < 0: right half-plane) */
  | {
      kind: "complex";
      type: "zero" | "pole";
      wn: number;
      delta: number;
      order: number;
    };

// ── constructors ────────────────────────────────────────────────────────────

export const gain = (k: number): Factor => ({ kind: "gain", k });
export const gainDb = (db: number): Factor => gain(10 ** (db / 20));
export const origin = (n: number): Factor => ({ kind: "origin", n });
export const realZero = (
  w: number,
  minimumPhase = true,
  order = 1,
): Factor => ({
  kind: "real",
  type: "zero",
  w,
  minimumPhase,
  order,
});
export const realPole = (
  w: number,
  minimumPhase = true,
  order = 1,
): Factor => ({
  kind: "real",
  type: "pole",
  w,
  minimumPhase,
  order,
});
export const complexPole = (wn: number, delta: number, order = 1): Factor => ({
  kind: "complex",
  type: "pole",
  wn,
  delta,
  order,
});
export const complexZero = (wn: number, delta: number, order = 1): Factor => ({
  kind: "complex",
  type: "zero",
  wn,
  delta,
  order,
});

/** sign of the exponent of a factor: +1 numerator, −1 denominator */
const expo = (f: Factor): number =>
  f.kind === "real" || f.kind === "complex"
    ? (f.type === "zero" ? 1 : -1) * f.order
    : 1;

/** Validity: corner frequencies must be positive and finite. */
export function isValidFactor(f: Factor): boolean {
  switch (f.kind) {
    case "gain":
      return Number.isFinite(f.k) && f.k !== 0;
    case "origin":
      return Number.isInteger(f.n);
    case "real":
      return Number.isFinite(f.w) && f.w > 0 && f.order >= 1;
    case "complex":
      return (
        Number.isFinite(f.wn) &&
        f.wn > 0 &&
        Number.isFinite(f.delta) &&
        f.order >= 1
      );
  }
}

// ── exact response of one factor ────────────────────────────────────────────

/** Value of the factor at s = jω. */
export function factorResponse(f: Factor, w: number): Complex {
  switch (f.kind) {
    case "gain":
      return c(f.k, 0);
    case "origin": {
      // (jω)^n
      const mag = w ** f.n;
      const ang = (f.n * Math.PI) / 2;
      return c(mag * Math.cos(ang), mag * Math.sin(ang));
    }
    case "real": {
      const u = w / f.w;
      let z: Complex = c(1, f.minimumPhase ? u : -u);
      let acc: Complex = ONE;
      for (let i = 0; i < f.order; i++) acc = mul(acc, z);
      z = acc;
      return f.type === "zero" ? z : div(ONE, z);
    }
    case "complex": {
      const u = w / f.wn;
      const base = c(1 - u * u, 2 * f.delta * u);
      let acc: Complex = ONE;
      for (let i = 0; i < f.order; i++) acc = mul(acc, base);
      return f.type === "zero" ? acc : div(ONE, acc);
    }
  }
}

/** Magnitude of one factor in dB. */
export function factorMagDb(f: Factor, w: number): number {
  switch (f.kind) {
    case "gain":
      return 20 * Math.log10(Math.abs(f.k));
    case "origin":
      return 20 * f.n * Math.log10(w);
    case "real": {
      const u = w / f.w;
      return expo(f) * 10 * Math.log10(1 + u * u);
    }
    case "complex": {
      const u = w / f.wn;
      const m2 = (1 - u * u) ** 2 + (2 * f.delta * u) ** 2;
      return expo(f) * 10 * Math.log10(m2);
    }
  }
}

/** Phase of one factor in degrees (continuous in ω, not wrapped). */
export function factorPhaseDeg(f: Factor, w: number): number {
  const RAD = 180 / Math.PI;
  switch (f.kind) {
    case "gain":
      return f.k < 0 ? 180 : 0;
    case "origin":
      return 90 * f.n;
    case "real": {
      const a = Math.atan(w / f.w) * RAD;
      return expo(f) * (f.minimumPhase ? a : -a);
    }
    case "complex": {
      const u = w / f.wn;
      // atan2 keeps the branch continuous: 0 → ±180° as ω goes 0 → ∞
      const a = Math.atan2(2 * f.delta * u, 1 - u * u) * RAD;
      return expo(f) * a;
    }
  }
}

// ── product of factors ──────────────────────────────────────────────────────

export function bodeMagDb(factors: Factor[], w: number): number {
  return factors.reduce((s, f) => s + factorMagDb(f, w), 0);
}

export function bodePhaseDeg(factors: Factor[], w: number): number {
  return factors.reduce((s, f) => s + factorPhaseDeg(f, w), 0);
}

/** G(jω) as the product of the factors. */
export function bodeResponse(factors: Factor[], w: number): Complex {
  return factors.reduce((p, f) => mul(p, factorResponse(f, w)), ONE);
}

// ── asymptotic approximation ────────────────────────────────────────────────

/**
 * Straight-line magnitude of one factor: constant until the corner, then
 * ±20·order dB/dec (real) or ±40·order dB/dec (complex).
 */
export function factorAsymMagDb(f: Factor, w: number): number {
  switch (f.kind) {
    case "gain":
    case "origin":
      return factorMagDb(f, w);
    case "real":
      return w <= f.w ? 0 : expo(f) * 20 * Math.log10(w / f.w);
    case "complex":
      return w <= f.wn ? 0 : expo(f) * 40 * Math.log10(w / f.wn);
  }
}

/**
 * Straight-line phase of one factor: 0 until a tenth of the corner, a ramp of
 * 45°/dec (real, ±90° in total) or 90°/dec (complex, ±180° in total) and a
 * constant from ten times the corner.
 */
export function factorAsymPhaseDeg(f: Factor, w: number): number {
  const ramp = (wc: number, total: number) => {
    if (w <= wc / 10) return 0;
    if (w >= wc * 10) return total;
    return (total / 2) * (1 + Math.log10(w / wc));
  };
  switch (f.kind) {
    case "gain":
    case "origin":
      return factorPhaseDeg(f, w);
    case "real":
      return expo(f) * (f.minimumPhase ? 1 : -1) * ramp(f.w, 90);
    case "complex":
      return expo(f) * Math.sign(f.delta || 1) * ramp(f.wn, 180);
  }
}

export const asymMagDb = (factors: Factor[], w: number): number =>
  factors.reduce((s, f) => s + factorAsymMagDb(f, w), 0);

export const asymPhaseDeg = (factors: Factor[], w: number): number =>
  factors.reduce((s, f) => s + factorAsymPhaseDeg(f, w), 0);

// ── corners and slopes ──────────────────────────────────────────────────────

export interface Corner {
  w: number;
  type: "zero" | "pole";
  kind: "real" | "complex";
  order: number;
  minimumPhase: boolean;
  /** change of slope in dB/dec at this corner */
  slopeChange: number;
}

/** All corner frequencies, sorted ascending. */
export function corners(factors: Factor[]): Corner[] {
  const out: Corner[] = [];
  for (const f of factors) {
    if (f.kind === "real") {
      out.push({
        w: f.w,
        type: f.type,
        kind: "real",
        order: f.order,
        minimumPhase: f.minimumPhase,
        slopeChange: expo(f) * 20,
      });
    } else if (f.kind === "complex") {
      out.push({
        w: f.wn,
        type: f.type,
        kind: "complex",
        order: f.order,
        minimumPhase: f.delta >= 0,
        slopeChange: expo(f) * 40,
      });
    }
  }
  return out.sort((a, b) => a.w - b.w);
}

export interface Segment {
  /** lower end in rad/s (0 for the first segment) */
  from: number;
  /** upper end in rad/s (Infinity for the last segment) */
  to: number;
  /** magnitude slope in dB/dec */
  slope: number;
}

/** Slope of the asymptote in each interval between corner frequencies. */
export function asymptoteSegments(factors: Factor[]): Segment[] {
  let slope = factors.reduce(
    (s, f) => (f.kind === "origin" ? s + 20 * f.n : s),
    0,
  );
  const cs = corners(factors);
  const out: Segment[] = [];
  let from = 0;
  let i = 0;
  while (i < cs.length) {
    const w = cs[i].w;
    out.push({ from, to: w, slope });
    // group corners that share a frequency
    while (i < cs.length && cs[i].w === w) {
      slope += cs[i].slopeChange;
      i++;
    }
    from = w;
  }
  out.push({ from, to: Infinity, slope });
  return out.filter((s) => s.to > s.from);
}

/** Low-frequency asymptote: slope and its value in dB at ω = 1 rad/s. */
export function lowFrequencyAsymptote(factors: Factor[]): {
  slope: number;
  dbAtOne: number;
  /** G(0) in dB when there is no factor at the origin, otherwise null */
  dcGainDb: number | null;
} {
  let n = 0;
  let db = 0;
  for (const f of factors) {
    if (f.kind === "gain") db += 20 * Math.log10(Math.abs(f.k));
    if (f.kind === "origin") n += f.n;
  }
  return { slope: 20 * n, dbAtOne: db, dcGainDb: n === 0 ? db : null };
}

/** Slope of the magnitude at high frequency in dB/dec. */
export function highFrequencySlope(factors: Factor[]): number {
  const segs = asymptoteSegments(factors);
  return segs[segs.length - 1].slope;
}

// ── errors of the asymptotic approximation ──────────────────────────────────

/** Real − asymptotic at the corner of a real factor, in dB (magnitude of a zero; negate for a pole). */
export const cornerErrorRealDb = (order = 1): number =>
  order * 10 * Math.log10(2);

/** Real − asymptotic at ω = ωn of a complex POLE: −20·log10(2δ). */
export const cornerErrorComplexPoleDb = (delta: number): number =>
  -20 * Math.log10(2 * delta);

// ── resonance of a complex pole pair ────────────────────────────────────────

export interface Resonance {
  /** ω_r = ωn √(1 − 2δ²) */
  wr: number;
  /** M_r = 1/(2δ√(1 − δ²)) (linear) */
  mr: number;
  mrDb: number;
}

/** Resonance peak of 1/(1 + 2δ s/ωn + s²/ωn²); null when δ ≥ 1/√2 or δ ≤ 0. */
export function resonance(wn: number, delta: number): Resonance | null {
  if (!(delta > 0) || delta >= Math.SQRT1_2 || !(wn > 0)) return null;
  const mr = 1 / (2 * delta * Math.sqrt(1 - delta * delta));
  return {
    wr: wn * Math.sqrt(1 - 2 * delta * delta),
    mr,
    mrDb: 20 * Math.log10(mr),
  };
}

/** δ that gives a requested peak M_r (linear, > 1): inverse of the formula above. */
export function deltaForPeak(mr: number): number | null {
  if (!(mr > 1)) return null;
  // δ² = (1 − √(1 − 1/Mr²)) / 2, the root with δ < 1/√2
  return Math.sqrt((1 - Math.sqrt(1 - 1 / (mr * mr))) / 2);
}

// ── standard first and second order ─────────────────────────────────────────

/** −3 dB point of a band-pass or resonant circuit: Q = 1/(2δ), BW = ωn/Q. */
export const qualityFactor = (delta: number): number => 1 / (2 * delta);

/**
 * Half-power frequencies of a series-RLC band-pass T = (2δ s/ωn)/(1 + 2δ s/ωn + s²/ωn²):
 * ω± = ωn(√(1 + δ²) ± δ).
 */
export function bandPassCutoffs(wn: number, delta: number): [number, number] {
  const r = Math.sqrt(1 + delta * delta);
  return [wn * (r - delta), wn * (r + delta)];
}

export const secondOrderPoles = (
  wn: number,
  delta: number,
): [Complex, Complex] => {
  if (delta < 1) {
    const wd = wn * Math.sqrt(1 - delta * delta);
    return [c(-delta * wn, wd), c(-delta * wn, -wd)];
  }
  const r = wn * Math.sqrt(delta * delta - 1);
  return [c(-delta * wn + r, 0), c(-delta * wn - r, 0)];
};

export type DampingCase =
  | "sobreamortiguado"
  | "crítico"
  | "subamortiguado"
  | "oscilatorio"
  | "inestable";

export function dampingCase(delta: number): DampingCase {
  if (delta < 0) return "inestable";
  if (delta === 0) return "oscilatorio";
  if (delta < 1) return "subamortiguado";
  if (delta === 1) return "crítico";
  return "sobreamortiguado";
}

/**
 * Impulse response of ωn²/(s² + 2δωn s + ωn²) (also the derivative of its
 * unit-step response).
 */
export function secondOrderImpulse(
  wn: number,
  delta: number,
  t: number,
): number {
  if (t < 0) return 0;
  if (delta === 0) return wn * Math.sin(wn * t);
  if (delta < 1) {
    const wd = wn * Math.sqrt(1 - delta * delta);
    return ((wn * wn) / wd) * Math.exp(-delta * wn * t) * Math.sin(wd * t);
  }
  if (delta === 1) return wn * wn * t * Math.exp(-wn * t);
  const r = wn * Math.sqrt(delta * delta - 1);
  const p1 = -delta * wn + r;
  const p2 = -delta * wn - r;
  return ((wn * wn) / (p1 - p2)) * (Math.exp(p1 * t) - Math.exp(p2 * t));
}

/** Unit-step response of ωn²/(s² + 2δωn s + ωn²) for any δ ≥ 0. */
export function secondOrderStep(wn: number, delta: number, t: number): number {
  if (t < 0) return 0;
  if (delta === 0) return 1 - Math.cos(wn * t);
  if (delta < 1) {
    const s = Math.sqrt(1 - delta * delta);
    const wd = wn * s;
    return (
      1 - (Math.exp(-delta * wn * t) / s) * Math.sin(wd * t + Math.acos(delta))
    );
  }
  if (delta === 1) return 1 - Math.exp(-wn * t) * (1 + wn * t);
  const r = wn * Math.sqrt(delta * delta - 1);
  const p1 = -delta * wn + r;
  const p2 = -delta * wn - r;
  return 1 - (p2 * Math.exp(p1 * t) - p1 * Math.exp(p2 * t)) / (p2 - p1);
}

/**
 * Unit-step response of ωn²(1 − s/sz)/(s² + 2δωn s + ωn²), a second-order
 * system with one real zero at s = sz (sz < 0: left half-plane; sz > 0:
 * non-minimum phase). DC gain 1. Without zero (`sz` not finite) it is the
 * plain second-order response.
 */
export function secondOrderStepWithZero(
  wn: number,
  delta: number,
  sz: number,
  t: number,
): number {
  const y = secondOrderStep(wn, delta, t);
  if (!Number.isFinite(sz) || sz === 0) return y;
  return y - secondOrderImpulse(wn, delta, t) / sz;
}

export interface StepMetrics {
  /** overshoot in % of the final value (0 if none) */
  overshootPct: number;
  /** time of the first peak in s (null when the response never overshoots) */
  peakTime: number | null;
  /** last time the response is outside ±2 % of the final value (s) */
  settlingTime: number | null;
}

/** Closed-form metrics of ωn²/(s² + 2δωn s + ωn²) with 0 < δ < 1. */
export function secondOrderFormulas(wn: number, delta: number): StepMetrics {
  if (!(delta > 0) || delta >= 1 || !(wn > 0)) {
    return { overshootPct: 0, peakTime: null, settlingTime: null };
  }
  const s = Math.sqrt(1 - delta * delta);
  return {
    overshootPct: 100 * Math.exp((-Math.PI * delta) / s),
    peakTime: Math.PI / (wn * s),
    // usual 2 % rule of thumb
    settlingTime: 4 / (delta * wn),
  };
}

/** Numerical metrics from samples (ts must be increasing, final value = `yf`). */
export function stepMetrics(
  ts: number[],
  ys: number[],
  yf: number,
): StepMetrics {
  let peak = -Infinity;
  let tp = 0;
  for (let i = 0; i < ys.length; i++) {
    if (ys[i] > peak) {
      peak = ys[i];
      tp = ts[i];
    }
  }
  const over = yf !== 0 ? ((peak - yf) / Math.abs(yf)) * 100 : 0;
  let ts2: number | null = 0;
  for (let i = ys.length - 1; i >= 0; i--) {
    if (Math.abs(ys[i] - yf) > 0.02 * Math.abs(yf)) {
      ts2 = i === ys.length - 1 ? null : ts[i + 1];
      break;
    }
  }
  return {
    overshootPct: Math.max(0, over),
    peakTime: over > 1e-6 ? tp : null,
    settlingTime: ts2,
  };
}

// ── from roots to the Bode form ─────────────────────────────────────────────

/**
 * Bode form of G(s) = k ∏(s − z_i) / ∏(s − p_i). Roots at 0 become `origin`,
 * real roots r ≠ 0 become (1 − s/r) (minimum phase when r < 0) and conjugate
 * pairs a ± jb become (ωn, δ) with ωn² = a² + b², δ = −a/ωn. The constant
 * K_B collects every sign and scale. Complex roots must come with their
 * conjugate (give only the one with positive imaginary part).
 */
export function factorsFromRoots(
  k: number,
  zeros: Complex[],
  poles: Complex[],
): Factor[] {
  let kb = k;
  let nOrigin = 0;
  const out: Factor[] = [];
  const handle = (roots: Complex[], type: "zero" | "pole") => {
    const sgn = type === "zero" ? 1 : -1;
    for (const r of roots) {
      if (Math.abs(r.im) < 1e-12) {
        if (Math.abs(r.re) < 1e-12) {
          nOrigin += sgn;
        } else {
          // (s − r) = (−r)(1 − s/r)
          kb *= (-r.re) ** sgn;
          out.push({
            kind: "real",
            type,
            w: Math.abs(r.re),
            minimumPhase: r.re < 0,
            order: 1,
          });
        }
      } else if (r.im > 0) {
        // (s − r)(s − r*) = s² − 2a s + a² + b²
        const wn2 = r.re * r.re + r.im * r.im;
        kb *= wn2 ** sgn;
        out.push({
          kind: "complex",
          type,
          wn: Math.sqrt(wn2),
          delta: -r.re / Math.sqrt(wn2),
          order: 1,
        });
      }
    }
  };
  handle(zeros, "zero");
  handle(poles, "pole");
  const head: Factor[] = [gain(kb)];
  if (nOrigin !== 0) head.push(origin(nOrigin));
  return [...head, ...out];
}

/** |G(jω)| through the product of the factors, for tests and tables. */
export const bodeMag = (factors: Factor[], w: number): number =>
  abs(bodeResponse(factors, w));
