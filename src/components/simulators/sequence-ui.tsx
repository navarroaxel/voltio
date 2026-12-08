"use client";

import { NumField } from "@/components/ui";
import { abs, argDeg, c, type Complex } from "@/lib/complex";
import { fmt } from "@/lib/format";

/** `12,34 ∠ −56,7°`, or «—» when the value is not finite. */
export function polarText(z: Complex, d = 2): string {
  if (!Number.isFinite(z.re) || !Number.isFinite(z.im)) return "—";
  return `${fmt(abs(z), d)} ∠ ${fmt(argDeg(z), 1)}°`;
}

/** `R + jX` as a pair of numeric fields; `name` is the math symbol, e.g. `Z_a`. */
export function ZInput({
  name,
  z,
  onChange,
}: {
  name: string;
  z: Complex;
  onChange: (z: Complex) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <NumField
        label={`$R$ de $${name}$`}
        unit="Ω"
        value={z.re}
        onChange={(v) => onChange(c(v, z.im))}
      />
      <NumField
        label={`$X$ de $${name}$`}
        unit="Ω"
        value={z.im}
        onChange={(v) => onChange(c(z.re, v))}
      />
    </div>
  );
}
