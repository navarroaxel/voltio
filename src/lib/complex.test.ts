import { describe, expect, it } from "vitest";
import {
  A2_OP,
  A_OP,
  ONE,
  abs,
  add,
  argDeg,
  c,
  close,
  div,
  mul,
  polarDeg,
} from "./complex";

describe("complex", () => {
  it("multiplies and divides", () => {
    expect(close(mul(c(1, 2), c(3, -1)), c(5, 5))).toBe(true);
    expect(close(div(c(5, 5), c(3, -1)), c(1, 2))).toBe(true);
  });
  it("converts polar to rectangular and back", () => {
    const z = polarDeg(120, -120);
    expect(abs(z)).toBeCloseTo(120, 9);
    expect(argDeg(z)).toBeCloseTo(-120, 9);
  });
  it("the operator a satisfies 1 + a + a² = 0 and a³ = 1", () => {
    expect(close(add(ONE, A_OP, A2_OP), c(0, 0))).toBe(true);
    expect(close(mul(A_OP, A_OP, A_OP), ONE)).toBe(true);
  });
});
