import type { ReactNode } from "react";

/** Static SVG circuits for the sequence networks. SVG text uses Unicode, no KaTeX. */

const INK = "var(--foreground)";
const MUTED = "var(--muted)";

/** Label with a subscript: `lab("Z", "f")` → Z_f. */
const lab = (base: string, sub?: string): ReactNode => (
  <>
    {base}
    {sub && (
      <tspan fontSize="9" dy="3">
        {sub}
      </tspan>
    )}
  </>
);

function Wire({ pts }: { pts: [number, number][] }) {
  return (
    <polyline
      points={pts.map((p) => p.join(",")).join(" ")}
      fill="none"
      stroke={INK}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  );
}

/** Impedance box, horizontal (w×h) centred at (x, y); the label goes inside. */
function Imp({
  x,
  y,
  label,
  w = 62,
  h = 24,
  color = "var(--accent)",
}: {
  x: number;
  y: number;
  label: ReactNode;
  w?: number;
  h?: number;
  color?: string;
}) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx="3"
        fill="var(--card)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill={INK}>
        {label}
      </text>
    </g>
  );
}

/** Voltage source: circle with a sine inside. */
function Source({
  x,
  y,
  label,
  side = "left",
}: {
  x: number;
  y: number;
  label: ReactNode;
  side?: "left" | "right";
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="13"
        fill="var(--card)"
        stroke={INK}
        strokeWidth="1.6"
      />
      <path
        d={`M ${x - 7} ${y} q 3.5 -8 7 0 t 7 0`}
        fill="none"
        stroke={INK}
        strokeWidth="1.2"
      />
      <text
        x={side === "left" ? x - 19 : x + 19}
        y={y + 4}
        textAnchor={side === "left" ? "end" : "start"}
        fontSize="12"
        fill={INK}
      >
        {label}
      </text>
    </g>
  );
}

function Node({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="3" fill={INK} />;
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <line x1={x} y1={y} x2={x} y2={y + 6} />
      <line x1={x - 10} y1={y + 6} x2={x + 10} y2={y + 6} />
      <line x1={x - 6} y1={y + 10} x2={x + 6} y2={y + 10} />
      <line x1={x - 2.5} y1={y + 14} x2={x + 2.5} y2={y + 14} />
    </g>
  );
}

function Txt({
  x,
  y,
  children,
  anchor = "middle",
  color = MUTED,
  size = 11,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  color?: string;
  size?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color}>
      {children}
    </text>
  );
}

/** A small arrow head pointing right or down at (x, y). */
function Head({ x, y, dir }: { x: number; y: number; dir: "right" | "down" }) {
  const pts =
    dir === "right"
      ? `${x},${y} ${x - 7},${y - 3.5} ${x - 7},${y + 3.5}`
      : `${x},${y} ${x - 3.5},${y - 7} ${x + 3.5},${y - 7}`;
  return <polygon points={pts} fill="var(--accent-2)" />;
}

// ---------------------------------------------------------------------------

/** The three sequence networks of a generator on no-load with its neutral grounded through Zn. */
export function GeneratorSequenceNetworks() {
  const xs = [90, 260, 430];
  const top = 34;
  const bot = 196;
  const col = (x: number, kind: 1 | 2 | 0) => {
    const sourceY = 78;
    const zY = kind === 1 ? 134 : 108;
    return (
      <g key={kind}>
        <Wire
          pts={[
            [x, top],
            [x, bot],
          ]}
        />
        <circle
          cx={x}
          cy={top}
          r="4"
          fill="var(--card)"
          stroke={INK}
          strokeWidth="1.6"
        />
        <Txt x={x - 10} y={top + 4} anchor="end" color={INK}>
          a
        </Txt>
        {kind === 1 && <Source x={x} y={sourceY} label={lab("E", "a")} />}
        <Imp
          x={x}
          y={zY}
          w={30}
          h={44}
          label=""
          color={
            kind === 1
              ? "var(--accent)"
              : kind === 2
                ? "var(--accent-3)"
                : "var(--accent-4)"
          }
        />
        <Txt x={x + 24} y={zY + 4} anchor="start" color={INK} size={12}>
          {kind === 1 ? (
            lab("Z", "1")
          ) : kind === 2 ? (
            lab("Z", "2")
          ) : (
            <>
              {lab("Z", "g0")} + 3{lab("Z", "n")}
            </>
          )}
        </Txt>
        <Txt
          x={x + 12}
          y={top + 20}
          anchor="start"
          size={12}
          color="var(--accent-2)"
        >
          {lab("I", `a${kind}`)} ↓
        </Txt>
        <Txt
          x={x - 10}
          y={bot - 70 + (kind === 1 ? 0 : -6)}
          anchor="end"
          size={12}
          color={INK}
        >
          {lab("U", `a${kind}`)}
        </Txt>
        {kind === 0 ? (
          <>
            <Ground x={x} y={bot} />
            <Txt x={x} y={bot + 34} color={MUTED}>
              tierra
            </Txt>
          </>
        ) : (
          <>
            <Node x={x} y={bot} />
            <Txt x={x} y={bot + 20} color={MUTED}>
              neutro N
            </Txt>
          </>
        )}
        <Txt x={x} y={14} color={INK} size={12}>
          {kind === 1
            ? "Red directa"
            : kind === 2
              ? "Red inversa"
              : "Red homopolar"}
        </Txt>
      </g>
    );
  };
  return (
    <figure>
      <svg
        viewBox="0 0 520 250"
        className="w-full max-w-xl"
        role="img"
        aria-label="Redes de secuencia directa, inversa y homopolar de un generador con el neutro a tierra por Zn"
      >
        {xs.map((x, i) => col(x, ([1, 2, 0] as const)[i]))}
      </svg>
    </figure>
  );
}

export type FaultDiagramType = "slg" | "ll" | "llg" | "open";

/** Equivalent connection of the three sequence networks for each fault type. */
export function FaultNetworkDiagram({ type }: { type: FaultDiagramType }) {
  const top = 36;
  const bot = 164;
  const mid = (top + bot) / 2;
  const left = 56;
  const tag = (x: number, text: string) => (
    <Txt x={x} y={top - 20} size={10}>
      {text}
    </Txt>
  );
  const z1 = (x: number) => (
    <g>
      <Imp x={x} y={top} label={lab("Z", "1")} color="var(--accent)" />
      {tag(x, "red directa")}
    </g>
  );
  const z2 = (x: number) => (
    <g>
      <Imp x={x} y={top} label={lab("Z", "2")} color="var(--accent-3)" />
      {tag(x, "red inversa")}
    </g>
  );
  const z0 = (x: number) => (
    <g>
      <Imp
        x={x}
        y={top}
        w={86}
        label={
          <>
            {lab("Z", "0")} + 3{lab("Z", "n")}
          </>
        }
        color="var(--accent-4)"
      />
      {tag(x, "red homopolar")}
    </g>
  );
  const zf = (x: number, three: boolean) => (
    <g>
      <Imp
        x={x}
        y={top}
        label={
          <>
            {three ? "3" : ""}
            {lab("Z", "f")}
          </>
        }
        color={INK}
      />
      {tag(x, "falla")}
    </g>
  );
  const frame = (xr: number) => (
    <>
      <Wire
        pts={[
          [left, top],
          [xr, top],
          [xr, bot],
          [left, bot],
          [left, mid + 13],
        ]}
      />
      <Wire
        pts={[
          [left, top],
          [left, mid - 13],
        ]}
      />
      <Source x={left} y={mid} label={lab("E", "a")} />
    </>
  );
  const cur = (x: number, text: ReactNode) => (
    <g>
      <Head x={x + 12} y={top - 0.01 + 0} dir="right" />
      <Txt x={x} y={top + 26} size={12} color="var(--accent-2)">
        {text}
      </Txt>
    </g>
  );
  let body: ReactNode;
  let label: string;
  if (type === "slg") {
    label = "Monofásica a tierra: las tres redes en serie";
    body = (
      <>
        {frame(500)}
        {z1(140)}
        {z2(236)}
        {z0(350)}
        {zf(450, true)}
        {cur(
          96,
          <>
            {lab("I", "1")} = {lab("I", "2")} = {lab("I", "0")}
          </>,
        )}
      </>
    );
  } else if (type === "ll") {
    label = "Bifásica aislada: directa e inversa en serie, sin homopolar";
    body = (
      <>
        {frame(440)}
        {z1(150)}
        {z2(260)}
        {zf(370, false)}
        {cur(
          96,
          <>
            {lab("I", "1")} = −{lab("I", "2")}
          </>,
        )}
      </>
    );
  } else if (type === "open") {
    label = "Pérdida de una fase: directa e inversa en serie";
    body = (
      <>
        {frame(380)}
        {z1(150)}
        {z2(280)}
        {cur(
          96,
          <>
            {lab("I", "1")} = −{lab("I", "2")}
          </>,
        )}
      </>
    );
  } else {
    label =
      "Bifásica a tierra: la directa en serie con la inversa en paralelo con la homopolar";
    const xa = 250;
    const xb = 380;
    body = (
      <>
        <Wire
          pts={[
            [left, top],
            [xb, top],
          ]}
        />
        <Wire
          pts={[
            [left, bot],
            [xb, bot],
          ]}
        />
        <Wire
          pts={[
            [left, top],
            [left, mid - 13],
          ]}
        />
        <Wire
          pts={[
            [left, bot],
            [left, mid + 13],
          ]}
        />
        <Source x={left} y={mid} label={lab("E", "a")} />
        {z1(140)}
        {tag(140, "red directa")}
        <Node x={xa} y={top} />
        <Node x={xa} y={bot} />
        <Wire
          pts={[
            [xa, top],
            [xa, mid - 22],
          ]}
        />
        <Wire
          pts={[
            [xa, mid + 22],
            [xa, bot],
          ]}
        />
        <Imp x={xa} y={mid} w={30} h={44} label="" color="var(--accent-3)" />
        <Txt x={xa + 22} y={mid + 4} anchor="start" size={12} color={INK}>
          {lab("Z", "2")}
        </Txt>
        <Wire
          pts={[
            [xa, top],
            [xb, top],
          ]}
        />
        <Wire
          pts={[
            [xa, bot],
            [xb, bot],
          ]}
        />
        <Wire
          pts={[
            [xb, top],
            [xb, mid - 40],
          ]}
        />
        <Wire
          pts={[
            [xb, mid + 40],
            [xb, bot],
          ]}
        />
        <Imp
          x={xb}
          y={mid - 20}
          w={30}
          h={34}
          label=""
          color="var(--accent-4)"
        />
        <Imp x={xb} y={mid + 20} w={30} h={34} label="" color={INK} />
        <Wire
          pts={[
            [xb, mid - 3],
            [xb, mid + 3],
          ]}
        />
        <Txt x={xb + 22} y={mid - 16} anchor="start" size={12} color={INK}>
          {lab("Z", "0")} + 3{lab("Z", "n")}
        </Txt>
        <Txt x={xb + 22} y={mid + 24} anchor="start" size={12} color={INK}>
          3{lab("Z", "f")}
        </Txt>
        <Txt x={xa} y={top - 20} size={10}>
          red inversa
        </Txt>
        <Txt x={xb} y={top - 20} size={10}>
          homopolar + falla
        </Txt>
        {cur(96, <>{lab("I", "1")}</>)}
      </>
    );
  }
  return (
    <figure>
      <svg
        viewBox="0 0 540 200"
        className="w-full max-w-xl"
        role="img"
        aria-label={label}
      >
        {body}
      </svg>
      <figcaption className="text-xs text-muted">{label}.</figcaption>
    </figure>
  );
}

/** Y load fed by a three-phase source, with or without neutral conductor (slide 3.1 / 3.2). */
export function StarLoadDiagram({ neutral }: { neutral: boolean }) {
  const rows = [
    { y: 36, e: "a" },
    { y: 96, e: "b" },
    { y: 156, e: "c" },
  ];
  const xo = 40;
  const xs = 96;
  const xz = 230;
  const xc = 360;
  const yn = 204;
  return (
    <figure>
      <svg
        viewBox="0 0 480 250"
        className="w-full max-w-xl"
        role="img"
        aria-label={
          neutral
            ? "Generador en estrella y carga desequilibrada con conductor de neutro"
            : "Generador en estrella y carga desequilibrada sin neutro"
        }
      >
        <Wire
          pts={[
            [xo, rows[0].y],
            [xo, neutral ? yn : rows[2].y],
          ]}
        />
        <Wire
          pts={[
            [xc, rows[0].y],
            [xc, neutral ? yn : rows[2].y],
          ]}
        />
        {rows.map((r) => (
          <g key={r.e}>
            <Wire
              pts={[
                [xo, r.y],
                [xs - 13, r.y],
              ]}
            />
            <Source x={xs} y={r.y} label="" />
            <Txt x={xs} y={r.y - 20} color={INK} size={12}>
              {lab("E", r.e)}
            </Txt>
            <Wire
              pts={[
                [xs + 13, r.y],
                [xz - 31, r.y],
              ]}
            />
            <Imp x={xz} y={r.y} label={lab("Z", r.e)} />
            <Wire
              pts={[
                [xz + 31, r.y],
                [xc, r.y],
              ]}
            />
            <Txt
              x={(xs + xz) / 2 + 12}
              y={r.y - 6}
              color="var(--accent-2)"
              size={12}
            >
              {lab("I", r.e)} →
            </Txt>
          </g>
        ))}
        {rows.map((r) => (
          <g key={`n-${r.e}`}>
            <Node x={xo} y={r.y} />
            <Node x={xc} y={r.y} />
          </g>
        ))}
        <Txt x={xo - 8} y={rows[1].y + 4} anchor="end" color={INK} size={12}>
          o
        </Txt>
        <Txt x={xc + 8} y={rows[1].y + 4} anchor="start" color={INK} size={12}>
          o′
        </Txt>
        {neutral && (
          <g>
            <Wire
              pts={[
                [xo, yn],
                [xz - 31, yn],
              ]}
            />
            <Imp x={xz} y={yn} label={lab("Z", "n")} color="var(--accent-4)" />
            <Wire
              pts={[
                [xz + 31, yn],
                [xc, yn],
              ]}
            />
            <Node x={xo} y={yn} />
            <Node x={xc} y={yn} />
            <Txt x={xs + 70} y={yn - 6} color="var(--accent-2)" size={12}>
              {lab("I", "n")} ←
            </Txt>
          </g>
        )}
        <Txt
          x={xc + 12}
          y={rows[2].y + 36}
          anchor="start"
          size={12}
          color={INK}
        >
          {lab("U", "o′o")}
        </Txt>
      </svg>
    </figure>
  );
}
