import type { Metadata } from "next";
import { CatalogIndex } from "@/components/CatalogIndex";

export const metadata: Metadata = { title: "Simuladores" };

export default function Page() {
  return (
    <CatalogIndex
      kind="simulador"
      title="Simuladores"
      intro="Cambiá los datos de un circuito o de un sistema y mirá la respuesta, los diagramas y los fasoriales. Cada tema tiene su apunte con la teoría."
    />
  );
}
