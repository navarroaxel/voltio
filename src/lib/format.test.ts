import { describe, expect, it } from "vitest";
import { fmtTrim } from "./format";

describe("fmtTrim", () => {
  it("trims only fractional zeros", () => {
    expect(fmtTrim(10)).toBe("10");
    expect(fmtTrim(100, 0)).toBe("100");
    expect(fmtTrim(0, 0)).toBe("0");
    expect(fmtTrim(1.5)).toBe("1,5");
    expect(fmtTrim(1.592)).toBe("1,592");
  });
});
