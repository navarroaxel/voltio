import type { Metadata } from "next";
import Link from "next/link";
import { PolesZerosSim } from "@/components/simulators/PolesZerosSim";

export const metadata: Metadata = {
  title: "Polos, ceros y respuesta al escalón",
  description:
    "Sistema de segundo orden: mapa de polos, respuesta al escalón y módulo según ωn y δ.",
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
        Polos, ceros y respuesta al escalón
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Movés ωn, δ y un cero opcional y ves cómo cambian la posición de los
        polos, la respuesta al escalón y el pico de resonancia.
      </p>
      <PolesZerosSim />
    </main>
  );
}
