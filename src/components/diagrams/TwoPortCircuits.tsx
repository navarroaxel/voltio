/**
 * Static T and π circuits with labelled branches. Labels are Unicode (SVG
 * text cannot render KaTeX) and can be replaced to show numeric values.
 */
const LINE = "var(--foreground)";

function Box({
  x,
  y,
  w = 46,
  h = 20,
  label,
  color = "var(--accent)",
  dy = -8,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  color?: string;
  dy?: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="var(--card)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text
        x={x + w / 2}
        y={y + dy}
        textAnchor="middle"
        fontSize="13"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

function VBox({
  x,
  y,
  w = 20,
  h = 46,
  label,
  color = "var(--accent)",
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  color?: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="var(--card)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x + w + 8} y={y + h / 2 + 4} fontSize="13" fill={color}>
        {label}
      </text>
    </g>
  );
}

const Dot = ({ x, y }: { x: number; y: number }) => (
  <circle
    cx={x}
    cy={y}
    r="3"
    fill="var(--background)"
    stroke={LINE}
    strokeWidth="1.5"
  />
);

const W = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke={LINE} strokeWidth="1.8" />
);

export function TwoPortT({
  labels = { z1: "Z₁", z2: "Z₂", z3: "Z₃" },
  caption,
}: {
  labels?: { z1: string; z2: string; z3: string };
  caption?: string;
}) {
  return (
    <figure>
      <svg
        viewBox="0 0 380 170"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito T con tres ramas"
      >
        <W d="M 30 40 H 80 M 126 40 H 177 M 177 40 V 62 M 177 108 V 130 M 177 40 H 214 M 260 40 H 350 M 30 130 H 350" />
        <Box x={80} y={30} label={labels.z1} />
        <Box x={214} y={30} label={labels.z2} />
        <VBox x={167} y={62} label={labels.z3} />
        <Dot x={30} y={40} />
        <Dot x={30} y={130} />
        <Dot x={350} y={40} />
        <Dot x={350} y={130} />
        <circle cx="177" cy="40" r="2.5" fill={LINE} />
        <text
          x="30"
          y="90"
          fontSize="13"
          fill="var(--accent)"
          textAnchor="middle"
        >
          V₁
        </text>
        <text
          x="350"
          y="90"
          fontSize="13"
          fill="var(--accent)"
          textAnchor="middle"
        >
          V₂
        </text>
      </svg>
      {caption && (
        <figcaption className="mt-1 text-sm text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}

export function TwoPortPi({
  labels = { ya: "Yₐ", yb: "Y_b", yc: "Y_c" },
  caption,
}: {
  labels?: { ya: string; yb: string; yc: string };
  caption?: string;
}) {
  return (
    <figure>
      <svg
        viewBox="0 0 380 170"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito pi con tres ramas"
      >
        <W d="M 30 40 H 120 M 120 40 V 62 M 120 108 V 130 M 120 40 H 167 M 213 40 H 260 M 260 40 V 62 M 260 108 V 130 M 260 40 H 350 M 30 130 H 350" />
        <Box x={167} y={30} label={labels.yc} />
        <VBox x={110} y={62} label={labels.ya} />
        <VBox x={250} y={62} label={labels.yb} />
        <Dot x={30} y={40} />
        <Dot x={30} y={130} />
        <Dot x={350} y={40} />
        <Dot x={350} y={130} />
        <circle cx="120" cy="40" r="2.5" fill={LINE} />
        <circle cx="260" cy="40" r="2.5" fill={LINE} />
        <text
          x="30"
          y="90"
          fontSize="13"
          fill="var(--accent)"
          textAnchor="middle"
        >
          V₁
        </text>
        <text
          x="350"
          y="90"
          fontSize="13"
          fill="var(--accent)"
          textAnchor="middle"
        >
          V₂
        </text>
      </svg>
      {caption && (
        <figcaption className="mt-1 text-sm text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
