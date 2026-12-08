import type { Metadata } from "next";
import Link from "next/link";
import { LaplaceInverseCard } from "@/components/simulators/LaplaceInverseCard";

export const metadata: Metadata = {
  title: "Antitransformada por fracciones parciales",
  description:
    "Ingresá N(s) y D(s): polos, ceros, residuos, f(t) como fórmula y su gráfica, con la verificación del valor final.",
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
        Antitransformada por fracciones parciales
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cargá el numerador y el denominador de F(s) y mirá cómo se descompone:
        polos simples, complejos y múltiples, los residuos y la función del
        tiempo resultante.
      </p>
      <LaplaceInverseCard />
    </main>
  );
}
