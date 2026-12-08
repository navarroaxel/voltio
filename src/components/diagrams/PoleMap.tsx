import type { Complex } from "@/lib/complex";
import { r2 } from "@/lib/svg";

/**
 * s-plane: poles as crosses, zeros as circles. The scale is chosen from the
 * singularities (or `span`), the same in both axes.
 */
export function PoleMap({
  poles,
  zeros = [],
  span,
  height = 240,
  label = "Plano s",
}: {
  poles: Complex[];
  zeros?: Complex[];
  /** half-width of the visible region (same units as s); auto when omitted */
  span?: number;
  height?: number;
  label?: string;
}) {
  const all = [...poles, ...zeros].filter(
    (z) => Number.isFinite(z.re) && Number.isFinite(z.im),
  );
  const auto = Math.max(
    1e-9,
    ...all.map((z) => Math.max(Math.abs(z.re), Math.abs(z.im))),
  );
  const R = span ?? auto * 1.4;
  const W = 340;
  const H = height;
  const cx = W / 2;
  const cy = H / 2;
  const k = Math.min(cx - 28, cy - 22) / R;
  const X = (re: number) => r2(cx + re * k);
  const Y = (im: number) => r2(cy - im * k);
  const fmtTick = (v: number) =>
    String(+v.toPrecision(2)).replace(".", ",").replace("-", "−");
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={label}
    >
      {/* stable half-plane tint */}
      <rect
        x={0}
        y={0}
        width={cx}
        height={H}
        fill="var(--accent-3)"
        opacity="0.07"
      />
      <rect
        x={cx}
        y={0}
        width={W - cx}
        height={H}
        fill="var(--accent-2)"
        opacity="0.07"
      />
      <line x1={0} x2={W} y1={cy} y2={cy} stroke="var(--muted)" />
      <line x1={cx} x2={cx} y1={0} y2={H} stroke="var(--muted)" />
      <text
        x={W - 6}
        y={cy - 6}
        textAnchor="end"
        fontSize="11"
        fill="var(--muted)"
      >
        σ
      </text>
      <text x={cx + 6} y={12} fontSize="11" fill="var(--muted)">
        jω
      </text>
      <text x={8} y={H - 8} fontSize="11" fill="var(--accent-3)">
        semiplano estable
      </text>
      <text
        x={W - 8}
        y={H - 8}
        textAnchor="end"
        fontSize="11"
        fill="var(--accent-2)"
      >
        inestable
      </text>
      {[-R / 2, R / 2].map((v) => (
        <g key={v}>
          <line
            x1={X(v)}
            x2={X(v)}
            y1={cy - 3}
            y2={cy + 3}
            stroke="var(--muted)"
          />
          <text
            x={X(v)}
            y={cy + 15}
            textAnchor="middle"
            fontSize="10"
            fill="var(--muted)"
          >
            {fmtTick(v)}
          </text>
        </g>
      ))}
      {zeros
        .filter((z) => Number.isFinite(z.re) && Number.isFinite(z.im))
        .map((z, i) => (
          <circle
            key={`z${i}`}
            cx={X(z.re)}
            cy={Y(z.im)}
            r="5"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
          />
        ))}
      {poles
        .filter((z) => Number.isFinite(z.re) && Number.isFinite(z.im))
        .map((z, i) => (
          <g key={`p${i}`} stroke="var(--accent-2)" strokeWidth="2.5">
            <line
              x1={X(z.re) - 5}
              x2={X(z.re) + 5}
              y1={Y(z.im) - 5}
              y2={Y(z.im) + 5}
            />
            <line
              x1={X(z.re) - 5}
              x2={X(z.re) + 5}
              y1={Y(z.im) + 5}
              y2={Y(z.im) - 5}
            />
          </g>
        ))}
    </svg>
  );
}
