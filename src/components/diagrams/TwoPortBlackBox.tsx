/**
 * Two-port as a black box with the course's polarities: V1, I1 at port 1 and
 * V2, I2 at port 2, both currents entering. `port2` draws the termination used
 * in the tests: open, short circuit, or a load ZL.
 */
type Port2 = "free" | "open" | "short" | "load";

const LINE = "var(--foreground)";

function Arrow({
  x,
  y,
  dir,
  color,
}: {
  x: number;
  y: number;
  dir: "right" | "left";
  color: string;
}) {
  const s = dir === "right" ? 1 : -1;
  return (
    <g>
      <line
        x1={x - 22 * s}
        y1={y}
        x2={x}
        y2={y}
        stroke={color}
        strokeWidth="1.8"
      />
      <polygon
        points={`${x + 4 * s},${y} ${x - 5 * s},${y - 4} ${x - 5 * s},${y + 4}`}
        fill={color}
      />
    </g>
  );
}

export function TwoPortBlackBox({
  port2 = "free",
  caption,
}: {
  port2?: Port2;
  caption?: string;
}) {
  const top = 55;
  const bot = 125;
  return (
    <figure>
      <svg
        viewBox="0 0 380 180"
        className="w-full max-w-md"
        role="img"
        aria-label="Cuadripolo con las tensiones y corrientes de cada puerto"
      >
        {/* box */}
        <rect
          x="130"
          y="30"
          width="120"
          height="120"
          rx="6"
          fill="var(--card)"
          stroke={LINE}
          strokeWidth="1.8"
        />
        <text
          x="190"
          y="94"
          textAnchor="middle"
          fontSize="14"
          fill="var(--muted)"
        >
          cuadripolo
        </text>
        {/* terminals */}
        <line
          x1="50"
          y1={top}
          x2="130"
          y2={top}
          stroke={LINE}
          strokeWidth="1.8"
        />
        <line
          x1="50"
          y1={bot}
          x2="130"
          y2={bot}
          stroke={LINE}
          strokeWidth="1.8"
        />
        <line
          x1="250"
          y1={top}
          x2="330"
          y2={top}
          stroke={LINE}
          strokeWidth="1.8"
        />
        <line
          x1="250"
          y1={bot}
          x2="330"
          y2={bot}
          stroke={LINE}
          strokeWidth="1.8"
        />
        {[50, 330].flatMap((x) =>
          [top, bot].map((y) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="3"
              fill="var(--background)"
              stroke={LINE}
              strokeWidth="1.5"
            />
          )),
        )}
        {/* currents entering the box */}
        <Arrow x={112} y={top - 12} dir="right" color="var(--accent-2)" />
        <text
          x="84"
          y={top - 18}
          textAnchor="middle"
          fontSize="13"
          fill="var(--accent-2)"
        >
          I₁
        </text>
        <Arrow x={268} y={top - 12} dir="left" color="var(--accent-2)" />
        <text
          x="296"
          y={top - 18}
          textAnchor="middle"
          fontSize="13"
          fill="var(--accent-2)"
        >
          I₂
        </text>
        {/* port 1 voltage */}
        <text
          x="34"
          y={top + 4}
          textAnchor="end"
          fontSize="14"
          fill="var(--accent)"
        >
          +
        </text>
        <text
          x="34"
          y={bot + 5}
          textAnchor="end"
          fontSize="14"
          fill="var(--accent)"
        >
          −
        </text>
        <text
          x="60"
          y="94"
          textAnchor="middle"
          fontSize="14"
          fill="var(--accent)"
        >
          V₁
        </text>
        <path
          d={`M 66 ${top + 8} L 66 ${bot - 8}`}
          stroke="var(--accent)"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        {/* port 2 */}
        {port2 === "free" && (
          <>
            <text x="346" y={top + 4} fontSize="14" fill="var(--accent)">
              +
            </text>
            <text x="346" y={bot + 5} fontSize="14" fill="var(--accent)">
              −
            </text>
            <text
              x="322"
              y="94"
              textAnchor="middle"
              fontSize="14"
              fill="var(--accent)"
            >
              V₂
            </text>
            <path
              d={`M 314 ${top + 8} L 314 ${bot - 8}`}
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          </>
        )}
        {port2 === "open" && (
          <>
            <text x="346" y={top + 4} fontSize="14" fill="var(--accent)">
              +
            </text>
            <text x="346" y={bot + 5} fontSize="14" fill="var(--accent)">
              −
            </text>
            <text
              x="322"
              y="94"
              textAnchor="middle"
              fontSize="14"
              fill="var(--accent)"
            >
              V₂
            </text>
            <text
              x="268"
              y="168"
              textAnchor="middle"
              fontSize="12"
              fill="var(--muted)"
            >
              I₂ = 0 (vacío)
            </text>
          </>
        )}
        {port2 === "short" && (
          <>
            <line
              x1="330"
              y1={top}
              x2="330"
              y2={bot}
              stroke={LINE}
              strokeWidth="1.8"
            />
            <text
              x="268"
              y="168"
              textAnchor="middle"
              fontSize="12"
              fill="var(--muted)"
            >
              V₂ = 0 (cortocircuito)
            </text>
          </>
        )}
        {port2 === "load" && (
          <>
            <line
              x1="330"
              y1={top}
              x2="330"
              y2={72}
              stroke={LINE}
              strokeWidth="1.8"
            />
            <line
              x1="330"
              y1={108}
              x2="330"
              y2={bot}
              stroke={LINE}
              strokeWidth="1.8"
            />
            <rect
              x="320"
              y="72"
              width="20"
              height="36"
              fill="var(--card)"
              stroke={LINE}
              strokeWidth="1.8"
            />
            <text x="352" y="94" fontSize="14" fill="var(--foreground)">
              Z_L
            </text>
          </>
        )}
      </svg>
      {caption && (
        <figcaption className="mt-1 text-sm text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
