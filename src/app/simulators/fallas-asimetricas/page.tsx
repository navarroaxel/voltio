import type { Metadata } from "next";
import Link from "next/link";
import { FaultsSim } from "@/components/simulators/FaultsSim";

export const metadata: Metadata = {
  title: "Fallas asimétricas",
  description:
    "Corrientes de secuencia, de falla y tensiones de fase para cortocircuitos monofásicos, bifásicos y pérdida de fase, a partir de las impedancias de secuencia.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link
        href="/simulators"
        className="text-sm text-muted hover:text-foreground"
      >
        ← Simuladores
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Fallas asimétricas
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Elegí el tipo de falla, cargá las impedancias de Thevenin de secuencia y
        mirá cómo se conectan las redes, las corrientes de secuencia y de fase,
        y las tensiones en el punto de falla.
      </p>
      <FaultsSim />
    </main>
  );
}
