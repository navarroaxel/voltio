import { abs, argDeg, polarDeg, type Complex } from "@/lib/complex";
import { r2 } from "@/lib/svg";
import {
  fromSequence,
  sequenceSystems,
  toSequence,
  type Triplet,
} from "@/lib/sequence";
import { fmt } from "@/lib/format";

const W = 230;
const H = 230;
const PAD = 26;

export interface SeqArrow {
  /** plain text / Unicode label (SVG text cannot render KaTeX) */
  label: string;
  re: number;
  im: number;
  /** start point (default: the origin) */
  from?: [number, number];
  color: string;
  dash?: string;
  /** put the label next to the arrow's middle instead of its tip */
  labelMid?: boolean;
}

/** Phasor colors of phases a, b, c and of the sum. */
export const PHASE_COLORS = [
  "var(--accent)",
  "var(--accent-3)",
  "var(--accent-4)",
] as const;

/**
 * Generic phasor plot: arrows from the origin (or from `from`), real axis to
 * the right, imaginary up, the same scale on both axes. With `extent` the
 * view is the square [−extent, extent]² (to compare several panels); without
 * it, it is fitted to the arrows.
 */
export function SequencePhasorPlot({
  arrows,
  title,
  ariaLabel,
  extent,
}: {
  arrows: SeqArrow[];
  title?: string;
  ariaLabel: string;
  extent?: number;
}) {
  const start = (a: SeqArrow): [number, number] => a.from ?? [0, 0];
  const tip = (a: SeqArrow): [number, number] => [
    start(a)[0] + a.re,
    start(a)[1] + a.im,
  ];
  const pts = arrows.flatMap((a) => [start(a), tip(a)]);
  if (pts.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) {
    return (
      <p className="text-sm text-muted">
        No se puede dibujar el diagrama con estos datos.
      </p>
    );
  }
  const xs = [0, ...pts.map((p) => p[0])];
  const ys = [0, ...pts.map((p) => p[1])];
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  if (extent !== undefined) {
    minX = minY = -extent;
    maxX = maxY = extent;
  }
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const offX = (W - spanX * scale) / 2;
  const offY = (H - spanY * scale) / 2;
  const tx = (x: number) => r2(offX + (x - minX) * scale);
  const ty = (y: number) => r2(H - offY - (y - minY) * scale);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={ariaLabel}
      >
        <line
          x1={tx(minX)}
          y1={ty(0)}
          x2={tx(maxX)}
          y2={ty(0)}
          stroke="var(--border)"
        />
        <line
          x1={tx(0)}
          y1={ty(minY)}
          x2={tx(0)}
          y2={ty(maxY)}
          stroke="var(--border)"
        />
        {arrows.map((a, i) => {
          const [sx, sy] = start(a);
          const [ex, ey] = tip(a);
          const x1 = tx(sx);
          const y1 = ty(sy);
          const x2 = tx(ex);
          const y2 = ty(ey);
          const len = Math.hypot(x2 - x1, y2 - y1);
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const hx = (k: number) => r2(x2 - 8 * Math.cos(ang + k));
          const hy = (k: number) => r2(y2 - 8 * Math.sin(ang + k));
          const mx = a.labelMid ? (x1 + x2) / 2 : x2;
          const my = a.labelMid ? (y1 + y2) / 2 : y2;
          // label pushed away from the arrow line
          const nx = a.labelMid ? Math.sin(ang) * 11 : Math.cos(ang) * 12;
          const ny = a.labelMid ? -Math.cos(ang) * 11 : Math.sin(ang) * 12;
          const lx = r2(mx + nx);
          return (
            <g key={`${a.label}-${i}`}>
              {len > 0.5 && (
                <>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={a.color}
                    strokeWidth="2.2"
                    strokeDasharray={a.dash}
                  />
                  <polygon
                    points={`${x2},${y2} ${hx(-0.4)},${hy(-0.4)} ${hx(0.4)},${hy(0.4)}`}
                    fill={a.color}
                  />
                </>
              )}
              <text
                x={lx}
                y={r2(my + ny + 4)}
                fontSize="12"
                fill={a.color}
                textAnchor={
                  lx < W / 2 - 8 ? "end" : lx > W / 2 + 8 ? "start" : "middle"
                }
              >
                {a.label}
              </text>
            </g>
          );
        })}
        <circle cx={tx(0)} cy={ty(0)} r="2.5" fill="var(--foreground)" />
      </svg>
      {title && (
        <figcaption className="text-center text-xs text-muted">
          {title}
        </figcaption>
      )}
    </figure>
  );
}

const arrowOf = (
  z: Complex,
  label: string,
  color: string,
  extra: Partial<SeqArrow> = {},
): SeqArrow => ({ label, re: z.re, im: z.im, color, ...extra });

/**
 * A triplet, its three symmetrical systems and the recomposition by vector
 * addition. `mags`/`angs` (degrees) are plain numbers so a server page can
 * use it; `name` is the letter of the quantity ("I" or "U").
 */
export function SequenceDecomposition({
  mags,
  angs,
  name = "I",
}: {
  mags: [number, number, number];
  angs: [number, number, number];
  name?: string;
}) {
  const t = mags.map((m, k) => polarDeg(m, angs[k])) as Triplet;
  const seq = toSequence(t);
  const sys = sequenceSystems(seq);
  const rebuilt = fromSequence(seq);
  const letters = ["a", "b", "c"];
  const extent =
    Math.max(...mags, ...seq.map((s) => abs(s)), ...t.map((x) => abs(x))) * 1.1;
  const sysPanel = (s: Triplet, tag: string, merged: boolean) =>
    merged
      ? [
          arrowOf(
            s[0],
            `${name}a${tag}=${name}b${tag}=${name}c${tag}`,
            PHASE_COLORS[0],
          ),
        ]
      : s.map((z, k) =>
          arrowOf(z, `${name}${letters[k]}${tag}`, PHASE_COLORS[k]),
        );
  const chain = (k: 1 | 2) => {
    // phase a (k=1) or b (k=2) recomposed: x0 + x1' + x2'
    const parts: Complex[] = [sys[0][k - 1], sys[1][k - 1], sys[2][k - 1]];
    const tags = ["0", "1", "2"];
    let pos: [number, number] = [0, 0];
    const out: SeqArrow[] = parts.map((z, j) => {
      const arr: SeqArrow = {
        label: `${name}${letters[k - 1]}${tags[j]}`,
        re: z.re,
        im: z.im,
        from: pos,
        color: [PHASE_COLORS[2], PHASE_COLORS[0], "var(--accent-2)"][j],
        labelMid: true,
      };
      pos = [pos[0] + z.re, pos[1] + z.im];
      return arr;
    });
    out.push({
      label: `${name}${letters[k - 1]}`,
      re: rebuilt[k - 1].re,
      im: rebuilt[k - 1].im,
      color: "var(--foreground)",
      dash: "4 3",
    });
    return out;
  };
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <SequencePhasorPlot
        extent={extent}
        title="Terna original"
        ariaLabel="Terna trifásica desequilibrada"
        arrows={t.map((z, k) =>
          arrowOf(z, `${name}${letters[k]}`, PHASE_COLORS[k]),
        )}
      />
      <SequencePhasorPlot
        extent={extent}
        title="Secuencia directa (1)"
        ariaLabel="Sistema de secuencia directa"
        arrows={sysPanel(sys[1], "1", false)}
      />
      <SequencePhasorPlot
        extent={extent}
        title="Secuencia inversa (2)"
        ariaLabel="Sistema de secuencia inversa"
        arrows={sysPanel(sys[2], "2", false)}
      />
      <SequencePhasorPlot
        extent={extent}
        title="Secuencia homopolar (0)"
        ariaLabel="Sistema homopolar"
        arrows={sysPanel(sys[0], "0", true)}
      />
      <SequencePhasorPlot
        title={`Fase a: ${name}a = ${name}a0 + ${name}a1 + ${name}a2`}
        ariaLabel="Recomposición de la fase a por suma de vectores"
        arrows={chain(1)}
      />
      <SequencePhasorPlot
        title={`Fase b: ${name}b = ${name}b0 + ${name}b1 + ${name}b2`}
        ariaLabel="Recomposición de la fase b por suma de vectores"
        arrows={chain(2)}
      />
    </div>
  );
}

/** Same triplet drawn from magnitudes/angles in a single panel, with a note on |values|. */
export function SequenceValuesNote({
  seq,
  name = "I",
}: {
  seq: Triplet;
  name?: string;
}) {
  return (
    <ul className="grid gap-1 text-sm text-muted sm:grid-cols-3">
      {seq.map((s, k) => (
        <li key={k} className="font-mono tabular-nums">
          {name}a{k} = {fmt(abs(s), 3)} ∠ {fmt(argDeg(s), 1)}°
        </li>
      ))}
    </ul>
  );
}
