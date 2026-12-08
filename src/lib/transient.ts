/**
 * Transient response of linear circuits: first order (RC, RL) and series /
 * parallel RLC. SI units. The course's conventions: α = R/2L is the damping
 * coefficient (Np/s), ω0 = 1/√(LC) the natural frequency and δ = α/ω0 the
 * relative damping factor.
 */

import { c, div, mul, J, type Complex } from "./complex";

// ── first order ───────────────────────────────────────────────────────────

/** Time constant of an RC circuit, seconds. */
export const tauRC = (R: number, C: number): number => R * C;
/** Time constant of an RL circuit, seconds. */
export const tauRL = (L: number, R: number): number => L / R;

/**
 * Complete first-order response x(t) = x_f + (x(0⁺) − x_f)·e^{−t/τ}
 * (forced response plus natural response), for t ≥ 0.
 */
export function firstOrder(
  x0: number,
  xf: number,
  tau: number,
  t: number,
): number {
  return xf + (x0 - xf) * Math.exp(-t / tau);
}

/** Fraction of the total change completed after n time constants: 1 − e^{−n}. */
export const fractionAfter = (n: number): number => 1 - Math.exp(-n);

/** Time to go from x0 to a value x (between x0 and xf) in a first-order response. */
export function timeToReach(
  x0: number,
  xf: number,
  tau: number,
  x: number,
): number {
  const ratio = (x - xf) / (x0 - xf);
  return ratio > 0 && ratio <= 1 ? -tau * Math.log(ratio) : NaN;
}

/**
 * Series RL driven by v = Vm·sin(ωt + θ), switched on at t = 0 with i(0) = i0:
 * i(t) = I·sin(ωt + θ − φ) + [i0 − I·sin(θ − φ)]·e^{−t/τ},
 * with I = Vm/√(R² + ω²L²) and φ = atan(ωL/R).
 */
export function rlSine(p: {
  R: number;
  L: number;
  Vm: number;
  omega: number;
  theta: number;
  i0?: number;
}): { steadyAmp: number; phi: number; tau: number; i: (t: number) => number } {
  const { R, L, Vm, omega, theta, i0 = 0 } = p;
  const steadyAmp = Vm / Math.hypot(R, omega * L);
  const phi = Math.atan2(omega * L, R);
  const tau = L / R;
  return {
    steadyAmp,
    phi,
    tau,
    i: (t) =>
      steadyAmp * Math.sin(omega * t + theta - phi) +
      (i0 - steadyAmp * Math.sin(theta - phi)) * Math.exp(-t / tau),
  };
}

/**
 * Series RC driven by v = Vm·sin(ωt + θ), switched on at t = 0 with
 * u_C(0) = u0: capacitor voltage, with U = Vm/√(1 + (ωRC)²) and φ = atan(ωRC).
 */
export function rcSine(p: {
  R: number;
  C: number;
  Vm: number;
  omega: number;
  theta: number;
  u0?: number;
}): { steadyAmp: number; phi: number; tau: number; u: (t: number) => number } {
  const { R, C, Vm, omega, theta, u0 = 0 } = p;
  const tau = R * C;
  const steadyAmp = Vm / Math.hypot(1, omega * tau);
  const phi = Math.atan2(omega * tau, 1);
  return {
    steadyAmp,
    phi,
    tau,
    u: (t) =>
      steadyAmp * Math.sin(omega * t + theta - phi) +
      (u0 - steadyAmp * Math.sin(theta - phi)) * Math.exp(-t / tau),
  };
}

// ── second order ──────────────────────────────────────────────────────────

export type Damping = "over" | "critical" | "under" | "undamped";

export interface Roots {
  alpha: number;
  omega0: number;
  /** relative damping factor δ = α/ω0 */
  delta: number;
  damping: Damping;
  /** the two characteristic roots p1, p2 (complex conjugates if under-damped) */
  p1: Complex;
  p2: Complex;
  /** damped frequency ω_d = √(ω0² − α²), 0 if not under-damped */
  omegaD: number;
}

/** Classifies y'' + 2α y' + ω0² y = 0. */
export function classify(alpha: number, omega0: number): Roots {
  const delta = alpha / omega0;
  const tol = 1e-9;
  let damping: Damping;
  if (alpha === 0) damping = "undamped";
  else if (Math.abs(delta - 1) <= tol) damping = "critical";
  else damping = delta > 1 ? "over" : "under";
  const disc = alpha * alpha - omega0 * omega0;
  let p1: Complex;
  let p2: Complex;
  let omegaD = 0;
  if (damping === "critical") {
    p1 = c(-alpha);
    p2 = c(-alpha);
  } else if (damping === "over") {
    const s = Math.sqrt(disc);
    p1 = c(-alpha + s);
    p2 = c(-alpha - s);
  } else {
    omegaD = Math.sqrt(omega0 * omega0 - alpha * alpha);
    p1 = c(-alpha, omegaD);
    p2 = c(-alpha, -omegaD);
  }
  return { alpha, omega0, delta, damping, p1, p2, omegaD };
}

/** Series RLC: α = R/2L, ω0 = 1/√(LC). */
export const seriesRoots = (R: number, L: number, C: number): Roots =>
  classify(R / (2 * L), 1 / Math.sqrt(L * C));

/** Parallel RLC: α = 1/(2RC), ω0 = 1/√(LC). */
export const parallelRoots = (R: number, L: number, C: number): Roots =>
  classify(1 / (2 * R * C), 1 / Math.sqrt(L * C));

/** Critical resistance of the series RLC: 2√(L/C). */
export const rCritSeries = (L: number, C: number): number =>
  2 * Math.sqrt(L / C);
/** Critical resistance of the parallel RLC: ½√(L/C). */
export const rCritParallel = (L: number, C: number): number =>
  0.5 * Math.sqrt(L / C);

/**
 * Solution of y'' + a1·y' + a0·y = 0 with y(0) = y0, y'(0) = dy0, returning
 * y(t) and y'(t). Works in the four damping cases.
 */
export function homogeneous2(
  a1: number,
  a0: number,
  y0: number,
  dy0: number,
): { y: (t: number) => number; dy: (t: number) => number; roots: Roots } {
  const alpha = a1 / 2;
  const roots = classify(alpha, Math.sqrt(a0));
  if (roots.damping === "over") {
    const p1 = roots.p1.re;
    const p2 = roots.p2.re;
    const A1 = (dy0 - p2 * y0) / (p1 - p2);
    const A2 = (p1 * y0 - dy0) / (p1 - p2);
    return {
      roots,
      y: (t) => A1 * Math.exp(p1 * t) + A2 * Math.exp(p2 * t),
      dy: (t) => A1 * p1 * Math.exp(p1 * t) + A2 * p2 * Math.exp(p2 * t),
    };
  }
  if (roots.damping === "critical") {
    const B2 = dy0 + alpha * y0;
    return {
      roots,
      y: (t) => (y0 + B2 * t) * Math.exp(-alpha * t),
      dy: (t) => (B2 - alpha * (y0 + B2 * t)) * Math.exp(-alpha * t),
    };
  }
  const w = roots.omegaD;
  const B = (dy0 + alpha * y0) / w;
  return {
    roots,
    y: (t) =>
      Math.exp(-alpha * t) * (y0 * Math.cos(w * t) + B * Math.sin(w * t)),
    dy: (t) =>
      Math.exp(-alpha * t) *
      ((B * w - alpha * y0) * Math.cos(w * t) -
        (y0 * w + alpha * B) * Math.sin(w * t)),
  };
}

export interface RlcSolution {
  roots: Roots;
  /** capacitor voltage */
  uC: (t: number) => number;
  /** loop current */
  i: (t: number) => number;
}

/**
 * Series RLC with a DC source V_s applied at t = 0 (V_s = 0: source-free
 * discharge), initial current i0 and capacitor voltage u0. The state is
 * y = u_C − V_s, which obeys the homogeneous equation with y(0) = u0 − V_s
 * and y'(0) = i0/C; the current is i = C·dy/dt.
 */
export function rlcStep(p: {
  R: number;
  L: number;
  C: number;
  Vs?: number;
  i0?: number;
  u0?: number;
}): RlcSolution {
  const { R, L, C, Vs = 0, i0 = 0, u0 = 0 } = p;
  const h = homogeneous2(R / L, 1 / (L * C), u0 - Vs, i0 / C);
  return { roots: h.roots, uC: (t) => Vs + h.y(t), i: (t) => C * h.dy(t) };
}

export interface RlcSineSolution extends RlcSolution {
  /** steady-state amplitude of u_C and i, phases for sin(ωt + θ) reference */
  steady: {
    uCAmp: number;
    uCPhase: number;
    iAmp: number;
    iPhase: number;
    Z: Complex;
  };
}

/**
 * Series RLC driven by v = Vm·sin(ωt + θ) from t = 0, with initial i0 and
 * u0: steady-state sinusoid (phasor Î = V̂/Z, Û_C = Î/(jωC)) plus the natural
 * response that fixes the initial conditions.
 */
export function rlcSine(p: {
  R: number;
  L: number;
  C: number;
  Vm: number;
  omega: number;
  theta: number;
  i0?: number;
  u0?: number;
}): RlcSineSolution {
  const { R, L, C, Vm, omega, theta, i0 = 0, u0 = 0 } = p;
  const V = c(Vm * Math.cos(theta), Vm * Math.sin(theta)); // v = Im{V e^{jωt}}
  const Z = c(R, omega * L - 1 / (omega * C));
  const I = div(V, Z);
  const U = div(I, mul(J, c(omega * C)));
  const uSs = (t: number) =>
    U.re * Math.sin(omega * t) + U.im * Math.cos(omega * t);
  const iSs = (t: number) =>
    I.re * Math.sin(omega * t) + I.im * Math.cos(omega * t);
  const duSs0 = omega * U.re;
  const h = homogeneous2(R / L, 1 / (L * C), u0 - uSs(0), i0 / C - duSs0);
  return {
    roots: h.roots,
    uC: (t) => uSs(t) + h.y(t),
    i: (t) => iSs(t) + C * h.dy(t),
    steady: {
      uCAmp: Math.hypot(U.re, U.im),
      uCPhase: Math.atan2(U.im, U.re),
      iAmp: Math.hypot(I.re, I.im),
      iPhase: Math.atan2(I.im, I.re),
      Z,
    },
  };
}

/** Peak overshoot of the step response of an under-damped second-order system: e^{−πα/ω_d}. */
export const overshoot = (r: Roots): number =>
  r.damping === "under" ? Math.exp((-Math.PI * r.alpha) / r.omegaD) : 0;

/**
 * A sensible time span to plot the transient of a second-order system: about
 * five time constants of the slowest mode (or enough periods if barely damped).
 */
export function timeSpan(r: Roots): number {
  if (r.damping === "over") return 5 / Math.abs(r.p1.re);
  if (r.damping === "critical") return 6 / r.alpha;
  if (r.damping === "under")
    return Math.min(5 / r.alpha, (12 * 2 * Math.PI) / r.omegaD);
  return (6 * 2 * Math.PI) / r.omega0;
}

/**
 * Particular + natural solution of y'' + a1·y' + a0·y = k·e^{st} (real s with
 * s² + a1·s + a0 ≠ 0), with y(0) = y0, y'(0) = dy0. Used for the two-storage
 * circuit of the course (exponential source).
 */
export function secondOrderExp(p: {
  a1: number;
  a0: number;
  k: number;
  s: number;
  y0: number;
  dy0: number;
}): { y: (t: number) => number; forcedGain: number } {
  const { a1, a0, k, s, y0, dy0 } = p;
  const gain = k / (s * s + a1 * s + a0);
  const h = homogeneous2(a1, a0, y0 - gain, dy0 - s * gain);
  return { y: (t) => gain * Math.exp(s * t) + h.y(t), forcedGain: gain };
}
