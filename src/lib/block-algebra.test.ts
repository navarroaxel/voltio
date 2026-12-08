import { describe, expect, it } from "vitest";
import { c, close, div, mul, sub, add, ONE, type Complex } from "./complex";
import {
  closedLoop,
  evalRational,
  feedback,
  leaf,
  parallel,
  pickoffCompensation,
  rat,
  ratAdd,
  ratDiv,
  ratInv,
  ratMul,
  reduceBlock,
  series,
  summerCompensation,
  type Rational,
} from "./block-algebra";

const S = [c(0, 0.7), c(0, 3), c(1.2, 2.5), c(0, 40)];
const same = (a: Rational, b: Rational) =>
  S.forEach((s) => {
    const x = evalRational(a, s);
    const y = evalRational(b, s);
    expect(close(x, y, 1e-9 * (1 + Math.hypot(x.re, x.im)))).toBe(true);
  });

// small stand-ins for G_i, H_i
const G1 = rat([2], [1, 1]);
const G2 = rat([1, 3], [1, 4, 5]);
const G3 = rat([5], [1, 2]);
const G4 = rat([1], [1, 7]);
const G5 = rat([3, 1], [1, 6]);
const H1 = rat([1, 2], [1, 9]);
const H2 = rat([4], [1, 3]);
const H3 = rat([2, 1], [1, 5]);

/** Gaussian elimination for the node equations of the exercises. */
function solve(A: Complex[][], b: Complex[]): Complex[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++)
      if (
        Math.hypot(M[r][i].re, M[r][i].im) > Math.hypot(M[p][i].re, M[p][i].im)
      )
        p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = div(M[r][i], M[i][i]);
      for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mul(f, M[i][k]));
    }
  }
  return M.map((row, i) => div(row[n], row[i]));
}

describe("basic rules", () => {
  it("series multiplies, parallel adds, feedback G/(1 ± GH)", () => {
    same(reduceBlock(series(leaf(G1), leaf(G2))), ratMul(G1, G2));
    same(
      reduceBlock(
        parallel({ sign: 1, block: leaf(G1) }, { sign: -1, block: leaf(G2) }),
      ),
      ratAdd(G1, ratMul(G2, rat([-1]))),
    );
    for (const s of S) {
      const g = evalRational(G1, s);
      const h = evalRational(H1, s);
      const neg = evalRational(closedLoop(G1, H1), s);
      const pos = evalRational(closedLoop(G1, H1, "positive"), s);
      expect(close(neg, div(g, add(ONE, mul(g, h))), 1e-9)).toBe(true);
      expect(close(pos, div(g, sub(ONE, mul(g, h))), 1e-9)).toBe(true);
    }
  });
  it("unity negative feedback: G/(1+G)", () => {
    const g = rat([10], [1, 2, 0]);
    same(closedLoop(g, rat([1])), rat([10], [1, 2, 10]));
  });
});

describe("moving points across a block", () => {
  it("pickoff: moving it past G needs 1/G (downstream) or G (upstream)", () => {
    for (const s of S) {
      const g = evalRational(G2, s);
      const x = c(1.3, -0.4);
      // pickoff before G carries X; after moving it downstream the branch is (G·X)·(1/G)
      const branch = mul(
        mul(g, x),
        evalRational(pickoffCompensation(G2, "downstream"), s),
      );
      expect(close(branch, x, 1e-9)).toBe(true);
      const up = mul(x, evalRational(pickoffCompensation(G2, "upstream"), s));
      expect(close(up, mul(g, x), 1e-9)).toBe(true);
    }
  });
  it("summer: Y = G(X1 + X2) = G·X1 + G·X2", () => {
    for (const s of S) {
      const g = evalRational(G2, s);
      const x1 = c(0.4, 1);
      const x2 = c(-2, 0.3);
      const before = mul(g, add(x1, x2));
      const after = add(
        mul(g, x1),
        mul(x2, evalRational(summerCompensation(G2, "downstream"), s)),
      );
      expect(close(before, after, 1e-9)).toBe(true);
      // upstream: G·X1 + X2 = G(X1 + X2/G)
      const a = add(mul(g, x1), x2);
      const b = mul(
        g,
        add(x1, mul(x2, evalRational(summerCompensation(G2, "upstream"), s))),
      );
      expect(close(a, b, 1e-9)).toBe(true);
    }
  });
  it("1/G composed with G is 1", () => {
    same(ratMul(G2, ratInv(G2)), rat([1]));
    same(ratDiv(G2, G2), rat([1]));
  });
});

describe("worked exercise 1 (handout 'Ejercicio Diagrama de bloques')", () => {
  // forward path G1 · [1 + G2/(1 − G2H2)], return G3/(1 − G3H3), negative feedback
  const inner = feedback(leaf(G2), leaf(H2), "positive");
  const forward = series(
    leaf(G1),
    parallel({ sign: 1, block: leaf(rat([1])) }, { sign: 1, block: inner }),
  );
  const ret = feedback(leaf(G3), leaf(H3), "positive");
  const total = reduceBlock(feedback(forward, ret, "negative"));

  // published result
  const num = (s: Complex) =>
    mul(
      evalRational(G1, s),
      add(
        sub(ONE, mul(evalRational(G2, s), evalRational(H2, s))),
        evalRational(G2, s),
      ),
      sub(ONE, mul(evalRational(G3, s), evalRational(H3, s))),
    );
  const den = (s: Complex) => {
    const g1 = evalRational(G1, s),
      g2 = evalRational(G2, s),
      g3 = evalRational(G3, s);
    const h2 = evalRational(H2, s),
      h3 = evalRational(H3, s);
    const a = sub(ONE, mul(g2, h2));
    const b = sub(ONE, mul(g3, h3));
    return add(mul(a, b), mul(g1, g3, add(sub(ONE, mul(g2, h2)), g2)));
  };

  it("matches G1(1−G2H2+G2)(1−G3H3) / [(1−G2H2)(1−G3H3) + G1G3(1−G2H2+G2)]", () => {
    for (const s of S) {
      expect(close(evalRational(total, s), div(num(s), den(s)), 1e-9)).toBe(
        true,
      );
    }
  });
  it("matches the node equations solved directly", () => {
    // unknowns: e, a, u, y2, y, v, z  (R = 1)
    // e = R − z ; a = G1 e ; u = a + H2 y2 ; y2 = G2 u ; y = y2 + a ; v = y + H3 z ; z = G3 v
    for (const s of S) {
      const g1 = evalRational(G1, s),
        g2 = evalRational(G2, s),
        g3 = evalRational(G3, s);
      const h2 = evalRational(H2, s),
        h3 = evalRational(H3, s);
      const Z = c(0),
        O = c(1),
        M = c(-1);
      // order: e a u y2 y v z
      const A: Complex[][] = [
        [O, Z, Z, Z, Z, Z, O], //  e + z = 1
        [mul(M, g1), O, Z, Z, Z, Z, Z], //  a − G1 e = 0
        [Z, M, O, mul(M, h2), Z, Z, Z], //  u − a − H2 y2 = 0
        [Z, Z, mul(M, g2), O, Z, Z, Z], //  y2 − G2 u = 0
        [Z, M, Z, M, O, Z, Z], //  y − y2 − a = 0
        [Z, Z, Z, Z, M, O, mul(M, h3)], //  v − y − H3 z = 0
        [Z, Z, Z, Z, Z, mul(M, g3), O], //  z − G3 v = 0
      ];
      const y = solve(A, [O, Z, Z, Z, Z, Z, Z])[4];
      expect(close(y, evalRational(total, s), 1e-9)).toBe(true);
    }
  });
});

describe("worked exercise 2 (handout)", () => {
  // Y/R = [(G1+G2)G4 + (G2+G3)] G5 / (1 + (G1+G2) H2 + [(G1+G2)G4 + (G2+G3)] G5 H1)
  const g12 = ratAdd(G1, G2);
  const g23 = ratAdd(G2, G3);
  const p = ratMul(ratAdd(ratMul(g12, G4), g23), G5);
  const published = ratDiv(
    p,
    ratAdd(ratAdd(rat([1]), ratMul(g12, H2)), ratMul(p, H1)),
  );
  it("matches the node equations of the original diagram", () => {
    // e = R − H2 x − H1 y ; x = (G1+G2) e ; y = G5 (G4 x + (G2+G3) e)   (R = 1)
    for (const s of S) {
      const a = evalRational(g12, s),
        b = evalRational(g23, s);
      const g4 = evalRational(G4, s),
        g5 = evalRational(G5, s);
      const h1 = evalRational(H1, s),
        h2 = evalRational(H2, s);
      const Z = c(0),
        O = c(1);
      // unknowns e, x, y
      const A: Complex[][] = [
        [O, mul(h2), mul(h1)],
        [mul(c(-1), a), O, Z],
        [mul(c(-1), g5, b), mul(c(-1), g5, g4), O],
      ];
      const y = solve(A, [O, Z, Z])[2];
      expect(close(y, evalRational(published, s), 1e-9)).toBe(true);
    }
  });
  it("the intermediate forms agree (pickoff moved with 1/G4, loop H2/G4 closed)", () => {
    // inner loop: (G1+G2)G4 with feedback H2/G4 = (G1+G2)G4/(1+(G1+G2)H2)
    const loop = closedLoop(ratMul(g12, G4), ratDiv(H2, G4));
    same(loop, ratDiv(ratMul(g12, G4), ratAdd(rat([1]), ratMul(g12, H2))));
  });
});

describe("circuits as block diagrams", () => {
  it("RC: 1/R then 1/(Cs) with unity feedback gives 1/(1 + RCs)", () => {
    const R = 1e3,
      C = 1e-7;
    const fwd = series(leaf(rat([1 / R])), leaf(rat([1 / C], [1, 0])));
    same(reduceBlock(feedback(fwd, leaf(rat([1])))), rat([1], [R * C, 1]));
  });
  it("RLC: i = (u − v_c − R i)/(Ls) and v_c = i/(Cs) gives 1/(LCs² + RCs + 1)", () => {
    const R = 12,
      L = 3e-3,
      C = 2e-6;
    const ind = feedback(leaf(rat([1], [L, 0])), leaf(rat([R])));
    const fwd = series(ind, leaf(rat([1], [C, 0])));
    same(
      reduceBlock(feedback(fwd, leaf(rat([1])))),
      rat([1], [L * C, R * C, 1]),
    );
  });
});
