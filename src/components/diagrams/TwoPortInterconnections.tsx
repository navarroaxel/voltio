/** Block schemes of the three basic interconnections of two-ports. */
const LINE = "var(--foreground)";

const Block = ({
  x,
  y,
  label,
  sub,
}: {
  x: number;
  y: number;
  label: string;
  sub: string;
}) => (
  <g>
    <rect
      x={x}
      y={y}
      width="100"
      height="60"
      rx="5"
      fill="var(--card)"
      stroke="var(--accent)"
      strokeWidth="1.8"
    />
    <text
      x={x + 50}
      y={y + 28}
      textAnchor="middle"
      fontSize="14"
      fill="var(--accent)"
    >
      {label}
    </text>
    <text
      x={x + 50}
      y={y + 46}
      textAnchor="middle"
      fontSize="11"
      fill="var(--muted)"
    >
      {sub}
    </text>
  </g>
);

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
const Node = ({ x, y }: { x: number; y: number }) => (
  <circle cx={x} cy={y} r="2.8" fill={LINE} />
);
const W = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke={LINE} strokeWidth="1.8" />
);

function Fig({
  children,
  label,
  caption,
  h,
}: {
  children: React.ReactNode;
  label: string;
  caption?: string;
  h: number;
}) {
  return (
    <figure>
      <svg
        viewBox={`0 0 400 ${h}`}
        className="w-full max-w-md"
        role="img"
        aria-label={label}
      >
        {children}
      </svg>
      {caption && (
        <figcaption className="mt-1 text-sm text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}

export function TwoPortCascade({ caption }: { caption?: string }) {
  return (
    <Fig
      h={110}
      label="Conexión en cascada de dos cuadripolos"
      caption={caption}
    >
      <W d="M 20 35 H 90 M 190 35 H 210 M 310 35 H 380 M 20 75 H 90 M 190 75 H 210 M 310 75 H 380" />
      <Block x={90} y={25} label="a" sub="[A B; C D]ₐ" />
      <Block x={210} y={25} label="b" sub="[A B; C D]_b" />
      <Dot x={20} y={35} />
      <Dot x={20} y={75} />
      <Dot x={380} y={35} />
      <Dot x={380} y={75} />
      <text x="10" y="58" fontSize="13" fill="var(--accent)" textAnchor="end">
        V₁
      </text>
      <text x="390" y="58" fontSize="13" fill="var(--accent)">
        V₂
      </text>
    </Fig>
  );
}

export function TwoPortParallel({ caption }: { caption?: string }) {
  return (
    <Fig
      h={190}
      label="Conexión en paralelo de dos cuadripolos"
      caption={caption}
    >
      {/* a: terminals at y = 30/60, b: 120/150 */}
      <W d="M 90 30 H 50 V 120 H 90 M 20 75 H 50 M 90 60 H 30 V 150 H 90 M 20 105 H 30" />
      <W d="M 190 30 H 350 V 120 H 190 M 350 75 H 380 M 190 60 H 370 V 150 H 190 M 370 105 H 380" />
      <Block x={90} y={20} label="a" sub="y = yₐ" />
      <Block x={90} y={110} label="b" sub="y = y_b" />
      <Node x={50} y={75} />
      <Node x={350} y={75} />
      <Node x={30} y={105} />
      <Node x={370} y={105} />
      <Dot x={20} y={75} />
      <Dot x={20} y={105} />
      <Dot x={380} y={75} />
      <Dot x={380} y={105} />
      <text
        x="140"
        y="100"
        fontSize="12"
        fill="var(--muted)"
        textAnchor="middle"
      >
        mismas V
      </text>
    </Fig>
  );
}

export function TwoPortSeries({ caption }: { caption?: string }) {
  return (
    <Fig h={190} label="Conexión en serie de dos cuadripolos" caption={caption}>
      <W d="M 20 30 H 90 M 90 60 H 60 V 120 H 90 M 20 150 H 90" />
      <W d="M 190 30 H 380 M 190 60 H 340 V 120 H 190 M 190 150 H 380" />
      <Block x={90} y={20} label="a" sub="z = zₐ" />
      <Block x={90} y={110} label="b" sub="z = z_b" />
      <Dot x={20} y={30} />
      <Dot x={20} y={150} />
      <Dot x={380} y={30} />
      <Dot x={380} y={150} />
      <text
        x="140"
        y="100"
        fontSize="12"
        fill="var(--muted)"
        textAnchor="middle"
      >
        mismas I
      </text>
    </Fig>
  );
}
