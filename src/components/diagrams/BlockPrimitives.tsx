import type { ReactNode } from "react";

/** Shared SVG pieces for the block-diagram figures (static, no state). */

const S = "var(--foreground)";

/** Arrow-head marker; every figure that uses `Arrow` must render it once. */
export function BlockDefs() {
  return (
    <defs>
      <marker
        id="blk-arrow"
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 z" fill={S} />
      </marker>
    </defs>
  );
}

/** Polyline through the given points, with an arrow head at the end if `head`. */
export function Wire({
  pts,
  head = true,
}: {
  pts: Array<[number, number]>;
  head?: boolean;
}) {
  return (
    <polyline
      points={pts.map((p) => p.join(",")).join(" ")}
      fill="none"
      stroke={S}
      strokeWidth="1.5"
      markerEnd={head ? "url(#blk-arrow)" : undefined}
    />
  );
}

/** Rectangle centred on (cx, cy) with text inside. */
export function Box({
  cx,
  cy,
  w = 44,
  h = 28,
  label,
  size = 13,
}: {
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  label: string;
  size?: number;
}) {
  return (
    <g>
      <rect
        x={cx - w / 2}
        y={cy - h / 2}
        width={w}
        height={h}
        rx="3"
        fill="var(--card)"
        stroke={S}
        strokeWidth="1.5"
      />
      <text
        x={cx}
        y={cy + size * 0.35}
        textAnchor="middle"
        fontSize={size}
        fill={S}
      >
        {label}
      </text>
    </g>
  );
}

/** Summing point: circle with a cross; `signs` places ± next to the inputs. */
export function Sum({
  cx,
  cy,
  signs = {},
}: {
  cx: number;
  cy: number;
  signs?: Partial<Record<"left" | "top" | "bottom", string>>;
}) {
  const r = 10;
  const d = r * 0.7071;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="var(--card)"
        stroke={S}
        strokeWidth="1.5"
      />
      <line
        x1={cx - d}
        x2={cx + d}
        y1={cy - d}
        y2={cy + d}
        stroke={S}
        strokeWidth="1.2"
      />
      <line
        x1={cx - d}
        x2={cx + d}
        y1={cy + d}
        y2={cy - d}
        stroke={S}
        strokeWidth="1.2"
      />
      {signs.left && (
        <text
          x={cx - r - 9}
          y={cy - 5}
          fontSize="12"
          textAnchor="middle"
          fill={S}
        >
          {signs.left}
        </text>
      )}
      {signs.top && (
        <text
          x={cx + 9}
          y={cy - r - 3}
          fontSize="12"
          textAnchor="middle"
          fill={S}
        >
          {signs.top}
        </text>
      )}
      {signs.bottom && (
        <text
          x={cx + 9}
          y={cy + r + 12}
          fontSize="12"
          textAnchor="middle"
          fill={S}
        >
          {signs.bottom}
        </text>
      )}
    </g>
  );
}

/** Pickoff (branch) point. */
export function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="3" fill={S} />;
}

/** Plain label (signal name). */
export function Sig({
  x,
  y,
  children,
  anchor = "middle",
  size = 13,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  size?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fill={S}
      fontStyle="italic"
    >
      {children}
    </text>
  );
}

/** Wrapper: figure + svg + caption. */
export function BlockFigure({
  width,
  height,
  label,
  caption,
  children,
}: {
  width: number;
  height: number;
  label: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto w-full max-w-[560px]"
        role="img"
        aria-label={label}
      >
        <BlockDefs />
        {children}
      </svg>
      {caption && (
        <figcaption className="mt-1 text-center text-xs text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
