"use client";

import { LineChart } from "@/components/LineChart";

interface Case {
  title: string;
  /** pole position as text */
  poles: string;
  /** step response of 1/(...) normalised to a final value of 1 where it exists */
  y: (t: number) => number;
  tMax: number;
  yDomain: [number, number];
}

const WD1 = Math.sqrt(1 - 0.3 ** 2);
const WD2 = Math.sqrt(1 - 0.1 ** 2);

const CASES: Case[] = [
  {
    title: "Polo real negativo",
    poles: "s = −1",
    y: (t) => 1 - Math.exp(-t),
    tMax: 6,
    yDomain: [0, 1.2],
  },
  {
    title: "Par complejo en el semiplano izquierdo",
    poles: "s = −0,3 ± j·0,954",
    y: (t) =>
      1 -
      Math.exp(-0.3 * t) *
        (Math.cos(WD1 * t) + (0.3 / WD1) * Math.sin(WD1 * t)),
    tMax: 20,
    yDomain: [0, 1.6],
  },
  {
    title: "Par imaginario puro",
    poles: "s = ± j",
    y: (t) => 1 - Math.cos(t),
    tMax: 20,
    yDomain: [0, 2.2],
  },
  {
    title: "Par complejo en el semiplano derecho",
    poles: "s = +0,1 ± j·0,995",
    y: (t) =>
      1 -
      Math.exp(0.1 * t) * (Math.cos(WD2 * t) - (0.1 / WD2) * Math.sin(WD2 * t)),
    tMax: 20,
    yDomain: [-8, 8],
  },
];

/** Step responses that illustrate how the pole position sets the behaviour. */
export function PoleStepGallery() {
  return (
    <figure>
      <div className="grid gap-4 sm:grid-cols-2">
        {CASES.map((c) => {
          const n = 300;
          const pts: Array<[number, number]> = Array.from(
            { length: n + 1 },
            (_, i) => {
              const t = (c.tMax * i) / n;
              return [t, c.y(t)];
            },
          );
          return (
            <div key={c.title}>
              <p className="text-sm font-medium">{c.title}</p>
              <p className="text-xs text-muted">{c.poles}</p>
              <LineChart
                series={[{ label: "y(t)", color: "var(--accent)", pts }]}
                xDomain={[0, c.tMax]}
                yDomain={c.yDomain}
                xLabel="t (s)"
                yLabel="y"
                xFmt={(v) => String(+v.toFixed(0))}
                yFmt={(v) => String(+v.toFixed(1)).replace(".", ",")}
                xTicks={4}
                yTicks={4}
              />
            </div>
          );
        })}
      </div>
      <figcaption className="mt-1 text-xs text-muted">
        Respuestas al escalón de sistemas con esos polos (ejemplos calculados).
        Polos a la izquierda: la respuesta se asienta; sobre el eje imaginario:
        oscila sin amortiguarse; a la derecha: crece.
      </figcaption>
    </figure>
  );
}
