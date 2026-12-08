/**
 * Block-diagram algebra on rational transfer functions.
 *
 * A `Rational` is N(s)/D(s) with real coefficients in DESCENDING powers of s
 * (`[1, 3, 2]` is s² + 3s + 2). Operations build polynomials without
 * cancelling common factors, so tests compare two reductions by evaluating
 * them at some test frequencies (`evalRational`), not coefficient by
 * coefficient. Self-contained: it does not depend on `laplace.ts`.
 */
import { ZERO, add, c, div, mul, type Complex } from "./complex";

// ── polynomials ─────────────────────────────────────────────────────────────

/** Evaluates a polynomial (descending powers) at a complex s with Horner. */
export function evalPoly(p: number[], s: Complex): Complex {
  let acc: Complex = ZERO;
  for (const k of p) acc = add(mul(acc, s), c(k, 0));
  return acc;
}

export function polyMul(a: number[], b: number[]): number[] {
  const out = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

export function polyAdd(a: number[], b: number[]): number[] {
  const n = Math.max(a.length, b.length);
  const pa = [...new Array<number>(n - a.length).fill(0), ...a];
  const pb = [...new Array<number>(n - b.length).fill(0), ...b];
  return pa.map((x, i) => x + pb[i]);
}

export const polyScale = (a: number[], k: number): number[] =>
  a.map((x) => x * k);

// ── rational functions ──────────────────────────────────────────────────────

export interface Rational {
  num: number[];
  den: number[];
}

export const rat = (num: number[], den: number[] = [1]): Rational => ({
  num,
  den,
});

export const ONE_TF: Rational = rat([1]);
export const ZERO_TF: Rational = rat([0]);

export const ratMul = (a: Rational, b: Rational): Rational =>
  rat(polyMul(a.num, b.num), polyMul(a.den, b.den));

export const ratDiv = (a: Rational, b: Rational): Rational =>
  rat(polyMul(a.num, b.den), polyMul(a.den, b.num));

export const ratAdd = (a: Rational, b: Rational): Rational =>
  rat(
    polyAdd(polyMul(a.num, b.den), polyMul(b.num, a.den)),
    polyMul(a.den, b.den),
  );

export const ratNeg = (a: Rational): Rational =>
  rat(polyScale(a.num, -1), a.den);

export const ratSub = (a: Rational, b: Rational): Rational =>
  ratAdd(a, ratNeg(b));

export const ratInv = (a: Rational): Rational => rat(a.den, a.num);

export function evalRational(r: Rational, s: Complex): Complex {
  return div(evalPoly(r.num, s), evalPoly(r.den, s));
}

/** G(jω) */
export const freqResponse = (r: Rational, w: number): Complex =>
  evalRational(r, c(0, w));

// ── blocks ──────────────────────────────────────────────────────────────────

/**
 * - `tf`: a leaf (one block with its transfer function)
 * - `series`: blocks one after another
 * - `parallel`: signed sum of branches fed by the same input
 * - `feedback`: forward block G, return block H; `sign: "negative"` gives
 *   G/(1 + GH), `"positive"` gives G/(1 − GH)
 */
export type Block =
  | { t: "tf"; name?: string; g: Rational }
  | { t: "series"; blocks: Block[] }
  | { t: "parallel"; terms: { sign: 1 | -1; block: Block }[] }
  | {
      t: "feedback";
      forward: Block;
      back: Block;
      sign: "negative" | "positive";
    };

export const leaf = (g: Rational, name?: string): Block => ({
  t: "tf",
  g,
  name,
});
export const series = (...blocks: Block[]): Block => ({ t: "series", blocks });
export const parallel = (
  ...terms: { sign: 1 | -1; block: Block }[]
): Block => ({
  t: "parallel",
  terms,
});
export const feedback = (
  forward: Block,
  back: Block,
  sign: "negative" | "positive" = "negative",
): Block => ({ t: "feedback", forward, back, sign });

/** Reduces a block tree to a single rational function. */
export function reduceBlock(b: Block): Rational {
  switch (b.t) {
    case "tf":
      return b.g;
    case "series":
      return b.blocks.map(reduceBlock).reduce(ratMul, ONE_TF);
    case "parallel":
      return b.terms
        .map((t) =>
          t.sign === 1 ? reduceBlock(t.block) : ratNeg(reduceBlock(t.block)),
        )
        .reduce(ratAdd, ZERO_TF);
    case "feedback": {
      const g = reduceBlock(b.forward);
      const h = reduceBlock(b.back);
      // closed loop: G / (1 ± GH) = N_g D_h / (D_g D_h ± N_g N_h)
      const dl = ratMul(rat(g.den), rat(h.den));
      const d =
        b.sign === "negative"
          ? polyAdd(dl.num, polyMul(g.num, h.num))
          : polyAdd(dl.num, polyScale(polyMul(g.num, h.num), -1));
      return rat(polyMul(g.num, h.den), d);
    }
  }
}

/** Closed-loop transfer function T = G/(1 + GH) (or 1 − GH for positive feedback). */
export const closedLoop = (
  g: Rational,
  h: Rational,
  sign: "negative" | "positive" = "negative",
): Rational => reduceBlock(feedback(leaf(g), leaf(h), sign));

// ── moving points across a block G ──────────────────────────────────────────

/**
 * Block that must be inserted in the BRANCH of a pickoff point when the point
 * moves past a block G.
 * - moving it downstream (from before G to after G) the branch must still carry
 *   the signal that existed before G: insert 1/G;
 * - moving it upstream (from after G to before G) the branch must carry the
 *   signal after G: insert G.
 */
export const pickoffCompensation = (
  g: Rational,
  direction: "downstream" | "upstream",
): Rational => (direction === "downstream" ? ratInv(g) : g);

/**
 * Block that must be inserted in the OTHER input of a summing point when the
 * point moves past a block G that stays on the input being tracked.
 * - moving the summer downstream (from before G to after G) the other input,
 *   which used to be summed before G, must now pass through G;
 * - moving it upstream (from after G to before G) the other input must be
 *   divided by G.
 */
export const summerCompensation = (
  g: Rational,
  direction: "downstream" | "upstream",
): Rational => (direction === "downstream" ? g : ratInv(g));
