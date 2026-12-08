/**
 * Laplace transform helpers: rational functions F(s) = N(s)/D(s) with real
 * coefficients, poles/zeros, partial-fraction residues (simple, complex and
 * repeated poles) and the inverse transform as a real time function.
 *
 * Polynomials are coefficient arrays in DESCENDING powers: `[1, 3, 2]` is
 * s² + 3s + 2. Pure TypeScript, no React.
 */

import {
  abs,
  add,
  c,
  conj,
  div,
  mul,
  scale,
  sub,
  ZERO,
  ONE,
  type Complex,
} from "./complex";

export type Poly = number[];

// ── polynomials ───────────────────────────────────────────────────────────

/** Removes leading zeros (keeps at least one coefficient). */
export function trimPoly(p: Poly): Poly {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0) i++;
  return p.slice(i);
}

/** Degree of a polynomial (the zero polynomial has degree 0). */
export const polyDegree = (p: Poly): number => trimPoly(p).length - 1;

/** p(z) for a complex z (Horner). */
export function polyEval(p: Poly, z: Complex): Complex {
  let r = ZERO;
  for (const a of p) r = add(mul(r, z), c(a));
  return r;
}

/** p(x) for a real x. */
export function polyEvalReal(p: Poly, x: number): number {
  let r = 0;
  for (const a of p) r = r * x + a;
  return r;
}

export function polyDeriv(p: Poly): Poly {
  const n = p.length - 1;
  if (n < 1) return [0];
  return p.slice(0, n).map((a, i) => a * (n - i));
}

export function polyMul(a: Poly, b: Poly): Poly {
  const r = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)));
  return r;
}

/** Polynomial long division: a = q·b + r with deg r < deg b. */
export function polyDivide(a: Poly, b: Poly): { q: Poly; r: Poly } {
  const bt = trimPoly(b);
  let rem = trimPoly(a).slice();
  if (rem.length < bt.length) return { q: [0], r: rem };
  const q: number[] = [];
  while (rem.length >= bt.length) {
    const k = rem[0] / bt[0];
    q.push(k);
    for (let i = 0; i < bt.length; i++) rem[i] -= k * bt[i];
    rem = rem.slice(1);
  }
  if (rem.length === 0) rem = [0];
  return { q, r: trimPoly(rem) };
}

// ── roots ─────────────────────────────────────────────────────────────────

/** Taylor shift of a real polynomial around a complex point: p(z0 + u) in ascending powers of u. */
function taylorShift(p: Poly, z0: Complex): Complex[] {
  const a = p.map((x) => c(x));
  const n = a.length;
  for (let i = 0; i < n - 1; i++)
    for (let j = 1; j < n - i; j++) a[j] = add(a[j], mul(a[j - 1], z0));
  // After this, a[n-1-k] is the coefficient of u^k.
  return a.reverse();
}

/** Newton on `p` from `z0` (used on a derivative to refine a repeated root). */
function newtonRefine(p: Poly, z0: Complex): Complex {
  const dp = polyDeriv(p);
  let z = z0;
  for (let i = 0; i < 60; i++) {
    const d = polyEval(dp, z);
    if (abs(d) === 0) break;
    const step = div(polyEval(p, z), d);
    z = sub(z, step);
    if (abs(step) < 1e-15 * (1 + abs(z))) break;
  }
  return z;
}

/** All roots of the polynomial (with multiplicity), Durand–Kerner. */
export function polyRoots(p0: Poly): Complex[] {
  let p = trimPoly(p0);
  const roots: Complex[] = [];
  while (p.length > 1 && p[p.length - 1] === 0) {
    roots.push(ZERO);
    p = p.slice(0, -1);
  }
  const n = p.length - 1;
  if (n < 1) return roots;
  if (n === 1) return [...roots, c(-p[1] / p[0])];
  if (n === 2) {
    const [a, b, cc] = p;
    const disc = b * b - 4 * a * cc;
    if (disc >= 0) {
      // numerically stable form
      const sq = Math.sqrt(disc);
      const q = -0.5 * (b + (b >= 0 ? sq : -sq));
      const r1 = q / a;
      const r2 = q === 0 ? 0 : cc / q;
      return [...roots, c(r1), c(r2)];
    }
    const sq = Math.sqrt(-disc);
    return [
      ...roots,
      c(-b / (2 * a), sq / (2 * a)),
      c(-b / (2 * a), -sq / (2 * a)),
    ];
  }
  const monic = p.map((x) => x / p[0]);
  const radius = 1 + Math.max(...monic.slice(1).map(Math.abs));
  let z: Complex[] = Array.from({ length: n }, (_, k) => {
    const ang = (2 * Math.PI * k) / n + 0.4;
    return c(radius * 0.5 * Math.cos(ang), radius * 0.5 * Math.sin(ang));
  });
  for (let it = 0; it < 800; it++) {
    let delta = 0;
    z = z.map((zi, i) => {
      let denom = ONE;
      z.forEach((zj, j) => {
        if (j !== i) denom = mul(denom, sub(zi, zj));
      });
      const step = div(polyEval(monic, zi), denom);
      delta = Math.max(delta, abs(step) / (1 + abs(zi)));
      return sub(zi, step);
    });
    if (delta < 1e-14) break;
  }
  return [...roots, ...z];
}

export interface Pole {
  p: Complex;
  mult: number;
}

/** Groups numerically equal roots into poles with a multiplicity, refining the repeated ones. */
export function groupRoots(p: Poly, roots: Complex[], tol = 5e-4): Pole[] {
  const used = new Array<boolean>(roots.length).fill(false);
  const poles: Pole[] = [];
  roots.forEach((r, i) => {
    if (used[i]) return;
    const cluster = [r];
    used[i] = true;
    roots.forEach((s, j) => {
      if (!used[j] && abs(sub(r, s)) <= tol * (1 + abs(r))) {
        cluster.push(s);
        used[j] = true;
      }
    });
    const m = cluster.length;
    let mean = scale(add(...cluster), 1 / m);
    if (m > 1) {
      let dp = trimPoly(p);
      for (let k = 0; k < m - 1; k++) dp = polyDeriv(dp);
      mean = newtonRefine(dp, mean);
    }
    const scaleRef = 1 + abs(mean);
    if (Math.abs(mean.im) < 1e-9 * scaleRef) mean = c(mean.re, 0);
    if (Math.abs(mean.re) < 1e-12 * scaleRef) mean = c(0, mean.im);
    poles.push({ p: mean, mult: m });
  });
  // Conjugate partners computed independently can differ in the last digits:
  // force exact symmetry so the pairing below is reliable.
  poles.forEach((a, i) => {
    if (a.p.im > 0) {
      const j = poles.findIndex(
        (b, k) =>
          k !== i &&
          b.mult === a.mult &&
          abs(sub(b.p, conj(a.p))) < 1e-6 * (1 + abs(a.p)),
      );
      if (j >= 0) poles[j] = { p: conj(a.p), mult: a.mult };
    }
  });
  return poles.sort((a, b) => b.p.re - a.p.re || a.p.im - b.p.im);
}

// ── partial fractions and inverse transform ──────────────────────────────

/** One time-domain term: coef · t^power · e^{σt} · (cos(ωt+phase) if complex). */
export interface TimeTerm {
  kind: "real" | "complex";
  /** power of t (multiplicity − 1 at most) */
  power: number;
  /** real coefficient (for complex terms: the amplitude M = 2|A|/power!) */
  coef: number;
  sigma: number;
  omega: number;
  /** phase in radians (complex terms) */
  phase: number;
}

export interface PoleResidues {
  p: Complex;
  mult: number;
  /** residues[k−1] multiplies 1/(s−p)^k */
  residues: Complex[];
}

export interface Inverse {
  numerator: Poly;
  denominator: Poly;
  poles: Pole[];
  zeros: Complex[];
  /** polynomial part of an improper fraction: quotient in descending powers of s (impulses) */
  polynomialPart: Poly;
  /** residues of the proper part, one entry per DISTINCT pole (including the upper half of conjugate pairs and their conjugates) */
  residues: PoleResidues[];
  terms: TimeTerm[];
  /** δ(t) and derivatives: order n multiplies δ^(n)(t) */
  impulses: Array<{ order: number; coef: number }>;
  /** true if the denominator is a nonzero polynomial of degree ≥ 1 */
  ok: boolean;
}

/** Series product truncated to `len` terms (ascending powers). */
function seriesMul(a: Complex[], b: Complex[], len: number): Complex[] {
  const r: Complex[] = Array.from({ length: len }, () => ZERO);
  for (let i = 0; i < Math.min(a.length, len); i++)
    for (let j = 0; j < Math.min(b.length, len - i); j++)
      r[i + j] = add(r[i + j], mul(a[i], b[j]));
  return r;
}

function seriesInv(g: Complex[], len: number): Complex[] {
  const r: Complex[] = [div(ONE, g[0])];
  for (let n = 1; n < len; n++) {
    let acc = ZERO;
    for (let k = 1; k <= n; k++)
      if (k < g.length) acc = add(acc, mul(g[k], r[n - k]));
    r.push(scale(div(acc, g[0]), -1));
  }
  return r;
}

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

/** Zeros of the numerator (roots of N), with multiplicity. */
export const zerosOf = (n: Poly): Complex[] => {
  const t = trimPoly(n);
  return t.length > 1 ? polyRoots(t) : [];
};

/** Inverse Laplace transform of N(s)/D(s) for t > 0. */
export function inverseLaplace(numerator: Poly, denominator: Poly): Inverse {
  const N = trimPoly(numerator);
  const D = trimPoly(denominator);
  const empty: Inverse = {
    numerator: N,
    denominator: D,
    poles: [],
    zeros: [],
    polynomialPart: [0],
    residues: [],
    terms: [],
    impulses: [],
    ok: false,
  };
  const finite = (p: Poly) => p.every((x) => Number.isFinite(x));
  if (!finite(N) || !finite(D) || D.length < 2 || D[0] === 0) return empty;

  const { q, r } = polyDivide(N, D);
  const rem = trimPoly(r);
  const roots = polyRoots(D);
  const poles = groupRoots(D, roots);
  const lead = D[0];

  const residues: PoleResidues[] = poles.map((pole) => {
    const m = pole.mult;
    // numerator Taylor series around the pole
    const numT = taylorShift(rem, pole.p).slice(0, m);
    while (numT.length < m) numT.push(ZERO);
    // denominator without the factor (s − p)^m, as a series in u = s − p
    let g: Complex[] = [c(lead)];
    for (const other of poles) {
      if (other === pole) continue;
      const d = sub(pole.p, other.p);
      // (u + d)^mult by the binomial theorem, ascending in u
      const f: Complex[] = [];
      for (let k = 0; k <= other.mult; k++) {
        let dk = ONE;
        for (let i = 0; i < other.mult - k; i++) dk = mul(dk, d);
        f.push(
          scale(
            dk,
            factorial(other.mult) / (factorial(k) * factorial(other.mult - k)),
          ),
        );
      }
      g = seriesMul(g, f, m);
    }
    const h = seriesMul(numT, seriesInv(g, m), m);
    // h[n] is the coefficient of 1/(s−p)^(m−n)
    const residues = Array.from({ length: m }, (_, k) => h[m - 1 - k]);
    return { p: pole.p, mult: m, residues };
  });

  const terms: TimeTerm[] = [];
  for (const pr of residues) {
    const { p } = pr;
    if (Math.abs(p.im) === 0) {
      pr.residues.forEach((A, k) => {
        const coef = A.re / factorial(k);
        if (coef !== 0)
          terms.push({
            kind: "real",
            power: k,
            coef,
            sigma: p.re,
            omega: 0,
            phase: 0,
          });
      });
    } else if (p.im > 0) {
      pr.residues.forEach((A, k) => {
        const M = (2 * abs(A)) / factorial(k);
        if (M !== 0)
          terms.push({
            kind: "complex",
            power: k,
            coef: M,
            sigma: p.re,
            omega: p.im,
            phase: Math.atan2(A.im, A.re),
          });
      });
    }
  }

  const polynomialPart = trimPoly(q);
  const impulses = polynomialPart
    .map((coef, i, arr) => ({ order: arr.length - 1 - i, coef }))
    .filter((x) => x.coef !== 0);

  return {
    numerator: N,
    denominator: D,
    poles,
    zeros: zerosOf(N),
    polynomialPart,
    residues,
    terms,
    impulses,
    ok: true,
  };
}

/** f(t) for t > 0 (impulses excluded); 0 for t < 0. */
export function evalTime(inv: Inverse, t: number): number {
  if (t < 0) return 0;
  let s = 0;
  for (const x of inv.terms) {
    const base = x.coef * Math.pow(t, x.power) * Math.exp(x.sigma * t);
    s += x.kind === "real" ? base : base * Math.cos(x.omega * t + x.phase);
  }
  return s;
}

/** Initial value f(0⁺): null if F(s) is improper (impulsive at the origin). */
export function initialValue(N: Poly, D: Poly): number | null {
  const n = trimPoly(N);
  const d = trimPoly(D);
  const gap = d.length - n.length;
  if (gap < 0) return null;
  if (gap === 0) return n[0] / d[0];
  if (gap === 1) return n[0] / d[0] === 0 ? 0 : n[0] / d[0];
  return 0;
}

export type FinalValue =
  | { exists: true; value: number }
  | { exists: false; reason: "unstable" | "oscillating" | "invalid" };

/**
 * Final value theorem: lim s·F(s) as s→0. It exists only if every pole of
 * s·F(s) is in the open left half plane.
 */
export function finalValue(N: Poly, D: Poly): FinalValue {
  const n = trimPoly(N);
  const d = trimPoly(D);
  if (d.length < 2 || d[0] === 0) return { exists: false, reason: "invalid" };
  const poles = groupRoots(d, polyRoots(d));
  // pole cancelled by a zero? work on the reduced function: ignore poles where N vanishes
  const effective = poles.filter((pl) => {
    if (pl.mult > 1) return true;
    const scaleN = Math.max(...n.map(Math.abs), 1);
    return abs(polyEval(n, pl.p)) > 1e-9 * scaleN;
  });
  const tol = 1e-9;
  const unstable = effective.some((pl) => pl.p.re > tol * (1 + abs(pl.p)));
  if (unstable) return { exists: false, reason: "unstable" };
  const onAxis = effective.filter(
    (pl) => Math.abs(pl.p.re) <= tol * (1 + abs(pl.p)),
  );
  const originSimple = onAxis.filter((pl) => abs(pl.p) <= tol && pl.mult === 1);
  if (onAxis.length > originSimple.length || originSimple.length > 1)
    return { exists: false, reason: "oscillating" };
  if (originSimple.length === 0) return { exists: true, value: 0 };
  // D(s) = s·D1(s): the value is N(0)/D1(0)
  let dd = d.slice();
  while (dd.length > 1 && dd[dd.length - 1] === 0) dd = dd.slice(0, -1);
  return { exists: true, value: n[n.length - 1] / dd[dd.length - 1] };
}

// ── parsing and typesetting ──────────────────────────────────────────────

/**
 * Parses a list of coefficients ("1 3 2", "1; 3; 2", "1, 3, 2", "0,5 2").
 * Separators are spaces or `;`; a comma inside a number is the decimal
 * comma, and a trailing comma is ignored. Returns null if it has no valid
 * numbers or any token is invalid.
 */
export function parseCoeffs(text: string): Poly | null {
  const tokens = text
    .replace(/;/g, " ")
    .trim()
    .split(/\s+/)
    .map((t) => t.replace(/,+$/, ""))
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return null;
  const out: number[] = [];
  for (const t of tokens) {
    const v = Number(t.replace(",", "."));
    if (!Number.isFinite(v)) return null;
    out.push(v);
  }
  return out;
}

/** A number for KaTeX with up to 4 significant digits and a decimal comma. */
export function texCoef(x: number): string {
  if (!Number.isFinite(x)) return "?";
  const r = Number(x.toPrecision(4));
  let s = String(r);
  if (s.includes("e")) s = r.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  return s.replace(".", "{,}");
}

/** N(s) or D(s) typeset with the given variable. */
export function polyToTex(p: Poly, v = "s"): string {
  const t = trimPoly(p);
  const n = t.length - 1;
  let out = "";
  t.forEach((a, i) => {
    if (a === 0) return;
    const pow = n - i;
    const mag = Math.abs(a);
    const body =
      pow === 0
        ? texCoef(mag)
        : `${isOne(mag) ? "" : texCoef(mag)}${v}${pow > 1 ? `^{${pow}}` : ""}`;
    out +=
      out === ""
        ? a < 0
          ? `-${body}`
          : body
        : a < 0
          ? `-${body}`
          : `+${body}`;
  });
  return out === "" ? "0" : out;
}

const roundSmall = (x: number) => (Math.abs(x) < 1e-12 ? 0 : x);

/** Complex number for KaTeX, rectangular form. */
export function complexToTex(z: Complex): string {
  const re = roundSmall(z.re);
  const im = roundSmall(z.im);
  if (im === 0) return texCoef(re);
  const imAbs = isOne(im) ? "" : texCoef(Math.abs(im));
  const imPart = `${im < 0 ? "-" : "+"}j${imAbs}`;
  return re === 0 ? `${im < 0 ? "-" : ""}j${imAbs}` : `${texCoef(re)}${imPart}`;
}

const isOne = (x: number) => Number(Math.abs(x).toPrecision(8)) === 1;

/** f(t) as a KaTeX string (right-hand side, with the u(t) factor). */
export function inverseToTex(inv: Inverse): string {
  const timePow = (k: number) => (k === 0 ? "" : k === 1 ? "t" : `t^{${k}}`);
  const expo = (sigma: number) => {
    if (Math.abs(sigma) < 1e-12) return "";
    const mag = isOne(sigma) ? "" : texCoef(Math.abs(sigma));
    return `e^{${sigma < 0 ? "-" : ""}${mag}t}`;
  };
  const join = (
    parts: Array<{ value: number; body: (mag: string) => string }>,
  ) =>
    parts
      .map((p, i) => {
        const mag = isOne(p.value) ? "" : texCoef(Math.abs(p.value));
        const sign = p.value < 0 ? "-" : i === 0 ? "" : "+";
        return sign + p.body(mag);
      })
      .join("");

  const impulses = inv.impulses.map(({ order, coef }) => ({
    value: coef,
    body: (m: string) =>
      `${m}${order === 0 ? "\\delta(t)" : order === 1 ? "\\delta'(t)" : `\\delta^{(${order})}(t)`}`,
  }));
  const terms = inv.terms.map((x) => {
    if (x.kind === "real") {
      const rest = `${timePow(x.power)}${expo(x.sigma)}`;
      return {
        value: x.coef,
        body: (m: string) =>
          rest === "" ? (m === "" ? "1" : m) : `${m}${rest}`,
      };
    }
    const phaseDeg = (x.phase * 180) / Math.PI;
    const ph =
      Math.abs(phaseDeg) < 1e-9
        ? ""
        : `${phaseDeg < 0 ? "-" : "+"}${texCoef(Math.abs(phaseDeg))}^\\circ`;
    const w = isOne(x.omega) ? "" : texCoef(x.omega);
    return {
      value: x.coef,
      body: (m: string) =>
        `${m}${timePow(x.power)}${expo(x.sigma)}\\cos(${w}t${ph})`,
    };
  });
  if (impulses.length === 0 && terms.length === 0) return "f(t)=0";
  const imp = join(impulses);
  const tim =
    terms.length === 0
      ? ""
      : `${impulses.length > 0 ? "+" : ""}\\left(${join(terms)}\\right)u(t)`;
  return `f(t)=${imp}${tim}`;
}
