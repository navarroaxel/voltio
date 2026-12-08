import type { Metadata } from "next";
import { TwoPortSim } from "@/components/simulators/TwoPortSim";

export const metadata: Metadata = {
  title: "Parámetros de un cuadripolo",
  description:
    "Los seis juegos de parámetros de un T o un π, y los medidos en vacío y cortocircuito, con reciprocidad, impedancia de entrada y ganancia.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Parámetros de un cuadripolo
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Armá un circuito T o π, o cargá los ensayos en vacío y en cortocircuito,
        y mirá los parámetros z, y, h, g y ABCD, si el cuadripolo es recíproco o
        simétrico, y cómo se comporta con una carga.
      </p>
      <TwoPortSim />
    </main>
  );
}
