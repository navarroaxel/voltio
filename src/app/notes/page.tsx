import type { Metadata } from "next";
import { CatalogIndex } from "@/components/CatalogIndex";

export const metadata: Metadata = { title: "Apuntes" };

export default function Page() {
  return (
    <CatalogIndex
      kind="apunte"
      title="Apuntes"
      intro="Teoría de Electrotecnia II con las deducciones, las figuras y los ejemplos resueltos, basada en los apuntes de cátedra de Ingeniería en Energía Eléctrica de la UTN FRBA."
    />
  );
}
