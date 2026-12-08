import type { ReactNode } from "react";

/** Zero-sequence equivalent circuits of a three-phase transformer by connection (course Fig. 7). */

const INK = "var(--foreground)";
const MUTED = "var(--muted)";

type Kind = "through" | "primaryOnly" | "shunt" | "open" | "openDelta";

const CASES: { kind: Kind; title: string; note: string }[] = [
  {
    kind: "through",
    title: "Yg – Yg",
    note: "Ambos neutros a tierra: la corriente homopolar circula por los dos arrollamientos. Z₀ une los dos lados.",
  },
  {
    kind: "primaryOnly",
    title: "Yg – Y (secundario aislado)",
    note: "Sin camino a tierra en el secundario no hay I₀ allí, y por equilibrio de fmm tampoco en el primario: el secundario ve un circuito abierto.",
  },
  {
    kind: "shunt",
    title: "Yg – Δ",
    note: "La I₀ del primario se equilibra con una corriente que circula dentro del triángulo y no sale: el primario ve Z₀ a tierra y el secundario un abierto.",
  },
  {
    kind: "open",
    title: "Y – Δ (neutro aislado)",
    note: "Sin neutro a tierra no puede entrar I₀: abierto de ambos lados.",
  },
  {
    kind: "openDelta",
    title: "Δ – Δ",
    note: "La I₀ queda confinada dentro de los triángulos: abierto de ambos lados.",
  },
];

function Panel({ kind }: { kind: Kind }) {
  const y = 38;
  const yr = 92;
  const xp = 36;
  const xs = 224;
  const xz = 130;
  const dot = (x: number, yy: number, open = false) => (
    <circle
      cx={x}
      cy={yy}
      r="4"
      fill={open ? "var(--card)" : INK}
      stroke={INK}
      strokeWidth="1.5"
    />
  );
  const line = (x1: number, y1: number, x2: number, y2: number) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="1.6" />
  );
  const zbox = (dashed = false): ReactNode => (
    <g>
      <rect
        x={xz - 26}
        y={y - 12}
        width="52"
        height="24"
        rx="3"
        fill="var(--card)"
        stroke="var(--accent-4)"
        strokeWidth="1.8"
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <text x={xz} y={y + 4} textAnchor="middle" fontSize="12" fill={INK}>
        Z₀
      </text>
    </g>
  );
  return (
    <svg
      viewBox="0 0 260 112"
      className="w-full"
      role="img"
      aria-label="Circuito equivalente de secuencia homopolar"
    >
      <line
        x1="10"
        y1={yr}
        x2="250"
        y2={yr}
        stroke={MUTED}
        strokeDasharray="2 3"
      />
      <text x="250" y={yr + 14} textAnchor="end" fontSize="10" fill={MUTED}>
        referencia
      </text>
      <text x={xp} y={y - 16} textAnchor="middle" fontSize="11" fill={MUTED}>
        primario
      </text>
      <text x={xs} y={y - 16} textAnchor="middle" fontSize="11" fill={MUTED}>
        secundario
      </text>
      {kind === "through" && (
        <>
          {line(xp, y, xz - 26, y)}
          {line(xz + 26, y, xs, y)}
          {zbox()}
          {dot(xp, y)}
          {dot(xs, y)}
        </>
      )}
      {kind === "primaryOnly" && (
        <>
          {line(xp, y, xz - 26, y)}
          {line(xz + 26, y, xz + 48, y)}
          {zbox()}
          {dot(xp, y)}
          {dot(xz + 52, y, true)}
          {dot(xs, y, true)}
        </>
      )}
      {kind === "shunt" && (
        <>
          {line(xp, y, xz - 26, y)}
          {line(xz + 26, y, xz + 44, y)}
          {line(xz + 44, y, xz + 44, yr)}
          {zbox()}
          {dot(xp, y)}
          {dot(xz + 44, yr)}
          {dot(xs, y, true)}
        </>
      )}
      {(kind === "open" || kind === "openDelta") && (
        <>
          {zbox(true)}
          {dot(xp, y, true)}
          {dot(xs, y, true)}
        </>
      )}
    </svg>
  );
}

export function TransformerZeroSequence() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CASES.map((c, i) => (
        <figure key={c.kind} className="rounded-lg border border-border p-3">
          <figcaption className="mb-1 text-sm font-medium">
            ({"abcde"[i]}) {c.title}
          </figcaption>
          <Panel kind={c.kind} />
          <p className="mt-1 text-xs text-muted">{c.note}</p>
        </figure>
      ))}
    </div>
  );
}
