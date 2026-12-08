import type { ReactNode } from "react";

/*
 * Static SVG circuits for the transient notes. Every element is drawn
 * horizontally around the origin, 40 units long (leads included), and placed
 * with `translate` + `rotate`; wires join the element ends.
 */

const ink = "var(--foreground)";
const line = { stroke: ink, strokeWidth: 1.6, fill: "none" } as const;

type Rot = 0 | 90 | 270;
type At = { x: number; y: number; rot?: Rot };

function Place({ x, y, rot = 0, children }: At & { children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}>{children}</g>;
}

export function Res(p: At) {
  return (
    <Place {...p}>
      <polyline {...line} points="-20,0 -12,0 -9,-6 -3,6 3,-6 9,6 12,0 20,0" />
    </Place>
  );
}

export function Ind(p: At) {
  return (
    <Place {...p}>
      <path
        {...line}
        d="M-20 0 H-14 a3.5 3.5 0 0 1 7 0 a3.5 3.5 0 0 1 7 0 a3.5 3.5 0 0 1 7 0 a3.5 3.5 0 0 1 7 0 H20"
      />
    </Place>
  );
}

export function Cap(p: At) {
  return (
    <Place {...p}>
      <path {...line} d="M-20 0 H-3 M-3 -9 V9 M3 -9 V9 M3 0 H20" />
    </Place>
  );
}

/** Voltage source; "+" on the left of the unrotated drawing (on top when rot = 90). */
export function VSource(p: At) {
  return (
    <Place {...p}>
      <path {...line} d="M-20 0 H-12 M12 0 H20" />
      <circle {...line} r="12" />
      <path {...line} d="M-8 0 H-2 M-5 -3 V3 M2 0 H8" />
    </Place>
  );
}

/** Current source; the arrow points to the right of the unrotated drawing (down when rot = 90). */
export function ISource(p: At) {
  return (
    <Place {...p}>
      <path {...line} d="M-20 0 H-12 M12 0 H20" />
      <circle {...line} r="12" />
      <path {...line} d="M-7 0 H7 M3 -3.5 L7 0 L3 3.5" />
    </Place>
  );
}

/** Open switch (blade up, contact on the right). */
export function Switch(p: At) {
  return (
    <Place {...p}>
      <path {...line} d="M-20 0 H-12 M-12 0 L10 -14 M12 0 H20" />
      <circle cx="-12" cy="0" r="2" fill={ink} />
      <circle cx="12" cy="0" r="2" fill={ink} />
    </Place>
  );
}

export function Wire({ d }: { d: string }) {
  return <path {...line} d={d} />;
}

export function T({
  x,
  y,
  children,
  anchor = "middle",
  muted = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize="13"
      fill={muted ? "var(--muted)" : ink}
    >
      {children}
    </text>
  );
}

function Frame({
  w,
  h,
  label,
  children,
}: {
  w: number;
  h: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  );
}

/** Current arrow along a horizontal wire, pointing right. */
function Arrow({ x, y }: { x: number; y: number }) {
  return (
    <path
      stroke="var(--accent)"
      strokeWidth="1.6"
      fill="none"
      d={`M${x - 8} ${y} H${x + 8} M${x + 4} ${y - 3.5} L${x + 8} ${y} L${x + 4} ${y + 3.5}`}
    />
  );
}

/** RC discharge: a charged capacitor, a switch that closes at t = 0, and R. */
export function RcDischargeCircuit() {
  return (
    <Frame
      w={260}
      h={130}
      label="Circuito RC de descarga: capacitor cargado, llave y resistor"
    >
      <Wire d="M40 30 H65 M105 30 H130 M170 30 H220 V100 H40 V85 M40 45 V30" />
      <Cap x={40} y={65} rot={90} />
      <Switch x={85} y={30} />
      <Res x={150} y={30} />
      <T x={52} y={58} anchor="start">
        +
      </T>
      <T x={26} y={69} anchor="end">
        C
      </T>
      <T x={85} y={14}>
        t = 0
      </T>
      <T x={150} y={14}>
        R
      </T>
      <Arrow x={195} y={30} />
      <T x={195} y={20}>
        i
      </T>
      <T x={26} y={92} anchor="end" muted>
        u_C(0⁻)=U₀
      </T>
    </Frame>
  );
}

/** RL discharge: inductor with initial current, switch and R. */
export function RlDischargeCircuit() {
  return (
    <Frame
      w={260}
      h={130}
      label="Circuito RL de descarga: inductor con corriente inicial, llave y resistor"
    >
      <Wire d="M40 30 H65 M105 30 H130 M170 30 H220 V100 H40 V85 M40 45 V30" />
      <Ind x={40} y={65} rot={90} />
      <Switch x={85} y={30} />
      <Res x={150} y={30} />
      <T x={26} y={69} anchor="end">
        L
      </T>
      <T x={85} y={14}>
        t = 0
      </T>
      <T x={150} y={14}>
        R
      </T>
      <Arrow x={195} y={30} />
      <T x={195} y={20}>
        i
      </T>
      <T x={26} y={92} anchor="end" muted>
        i_L(0⁻)=I₀
      </T>
    </Frame>
  );
}

/** Step applied to a series RC. */
export function RcStepCircuit() {
  return (
    <Frame w={260} h={130} label="Circuito RC con fuente de continua y llave">
      <Wire d="M40 30 H65 M105 30 H130 M170 30 H220 V50 M220 80 V100 H40 V85 M40 45 V30" />
      <VSource x={40} y={65} rot={90} />
      <Switch x={85} y={30} />
      <Res x={150} y={30} />
      <Cap x={220} y={65} rot={90} />
      <T x={26} y={69} anchor="end">
        V
      </T>
      <T x={85} y={14}>
        t = 0
      </T>
      <T x={150} y={14}>
        R
      </T>
      <T x={234} y={69} anchor="start">
        C
      </T>
      <Arrow x={195} y={30} />
      <T x={195} y={20}>
        i
      </T>
    </Frame>
  );
}

/** Step applied to a series RL. */
export function RlStepCircuit() {
  return (
    <Frame w={260} h={130} label="Circuito RL con fuente de continua y llave">
      <Wire d="M40 30 H65 M105 30 H130 M170 30 H220 V45 M220 85 V100 H40 V85 M40 45 V30" />
      <VSource x={40} y={65} rot={90} />
      <Switch x={85} y={30} />
      <Res x={150} y={30} />
      <Ind x={220} y={65} rot={90} />
      <T x={26} y={69} anchor="end">
        V
      </T>
      <T x={85} y={14}>
        t = 0
      </T>
      <T x={150} y={14}>
        R
      </T>
      <T x={234} y={69} anchor="start">
        L
      </T>
      <Arrow x={195} y={30} />
      <T x={195} y={20}>
        i
      </T>
    </Frame>
  );
}

/** Series RLC with a source and a switch. */
export function SeriesRlcCircuit() {
  return (
    <Frame w={330} h={135} label="Circuito RLC serie con fuente y llave">
      <Wire d="M40 30 H55 M95 30 H110 M150 30 H170 M210 30 H290 V50 M290 80 V100 H40 V85 M40 45 V30" />
      <VSource x={40} y={65} rot={90} />
      <Switch x={75} y={30} />
      <Res x={130} y={30} />
      <Ind x={190} y={30} />
      <Cap x={290} y={65} rot={90} />
      <T x={26} y={69} anchor="end">
        v_s
      </T>
      <T x={75} y={14}>
        t = 0
      </T>
      <T x={130} y={14}>
        R
      </T>
      <T x={190} y={14}>
        L
      </T>
      <T x={304} y={69} anchor="start">
        C
      </T>
      <Arrow x={250} y={30} />
      <T x={250} y={20}>
        i
      </T>
      <T x={276} y={72} anchor="end" muted>
        u_C
      </T>
    </Frame>
  );
}

/** Parallel RLC fed by a current source. */
export function ParallelRlcCircuit() {
  return (
    <Frame
      w={300}
      h={135}
      label="Circuito RLC paralelo con fuente de corriente"
    >
      <Wire d="M50 25 H230 M50 105 H230 M50 25 V45 M50 85 V105 M110 25 V45 M110 85 V105 M170 25 V45 M170 85 V105 M230 25 V45 M230 85 V105" />
      <ISource x={50} y={65} rot={90} />
      <Res x={110} y={65} rot={90} />
      <Ind x={170} y={65} rot={90} />
      <Cap x={230} y={65} rot={90} />
      <T x={36} y={69} anchor="end">
        i_s
      </T>
      <T x={124} y={69} anchor="start">
        R
      </T>
      <T x={184} y={69} anchor="start">
        L
      </T>
      <T x={244} y={69} anchor="start">
        C
      </T>
      <T x={150} y={126} muted>
        la misma tensión u en los tres elementos
      </T>
    </Frame>
  );
}
