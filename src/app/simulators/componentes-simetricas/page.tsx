import type { Metadata } from "next";
import Link from "next/link";
import { SequenceComponentsSim } from "@/components/simulators/SequenceComponentsSim";

export const metadata: Metadata = {
  title: "Componentes simétricas de una terna",
  description:
    "Descomponé tres fasores en secuencia directa, inversa y homopolar, y resolvé una carga trifásica desequilibrada con y sin neutro.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/simulators"
        className="text-sm text-muted hover:text-foreground"
      >
        ← Simuladores
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Componentes simétricas de una terna
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cargá tres fasores y mirá sus tres sistemas simétricos y cómo se
        recomponen. En la segunda pestaña resolvés una carga en estrella
        desequilibrada, con o sin neutro, por componentes simétricas.
      </p>
      <SequenceComponentsSim />
    </main>
  );
}
