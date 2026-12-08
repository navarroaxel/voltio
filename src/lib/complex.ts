/**
 * Minimal complex-number helpers shared by every engine in `src/lib`
 * (sequence components, two-ports, Bode, transients). Angles are in radians
 * unless the name says `Deg`.
 */

export interface Complex {
  re: number;
  im: number;
}

export const c = (re: number, im = 0): Complex => ({ re, im });
export const ZERO: Complex = c(0, 0);
export const ONE: Complex = c(1, 0);
/** the imaginary unit j */
export const J: Complex = c(0, 1);

export const add = (...xs: Complex[]): Complex =>
  xs.reduce((s, x) => c(s.re + x.re, s.im + x.im), ZERO);
export const sub = (a: Complex, b: Complex): Complex =>
  c(a.re - b.re, a.im - b.im);
export const mul = (...xs: Complex[]): Complex =>
  xs.reduce(
    (p, x) => c(p.re * x.re - p.im * x.im, p.re * x.im + p.im * x.re),
    ONE,
  );
export const scale = (a: Complex, k: number): Complex => c(a.re * k, a.im * k);
export const conj = (a: Complex): Complex => c(a.re, -a.im);
export const neg = (a: Complex): Complex => c(-a.re, -a.im);
export const abs = (a: Complex): number => Math.hypot(a.re, a.im);
export const arg = (a: Complex): number => Math.atan2(a.im, a.re);
export const argDeg = (a: Complex): number => (arg(a) * 180) / Math.PI;

/** a / b; a zero divisor gives non-finite parts (callers show them as «—»). */
export function div(a: Complex, b: Complex): Complex {
  const d = b.re * b.re + b.im * b.im;
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
export const inv = (a: Complex): Complex => div(ONE, a);

/** magnitude and angle in radians → complex */
export const polar = (mag: number, ang: number): Complex =>
  c(mag * Math.cos(ang), mag * Math.sin(ang));
/** magnitude and angle in degrees → complex */
export const polarDeg = (mag: number, angDeg: number): Complex =>
  polar(mag, (angDeg * Math.PI) / 180);

/** the 120° rotation operator a = 1∠120° */
export const A_OP: Complex = polarDeg(1, 120);
/** a² = 1∠240° = 1∠−120° */
export const A2_OP: Complex = polarDeg(1, 240);

/** e^{jθ}-style principal powers: z^n for integer n ≥ 0 */
export function pow(a: Complex, n: number): Complex {
  let r = ONE;
  for (let i = 0; i < n; i++) r = mul(r, a);
  return r;
}

/** Same value within an absolute tolerance on both parts (tests). */
export const close = (a: Complex, b: Complex, tol = 1e-9): boolean =>
  Math.abs(a.re - b.re) <= tol && Math.abs(a.im - b.im) <= tol;
