import type { Metadata } from "next";
import Link from "next/link";
import { BodeSim } from "@/components/simulators/BodeSim";

export const metadata: Metadata = {
  title: "Diagrama de Bode",
  description: "Cargá ceros, polos y ganancia: curva real, asíntotas y fase.",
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
        Diagrama de Bode
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Armá G(s) con factores de Bode y mirá la curva real contra las
        asíntotas, las esquinas y las pendientes de cada tramo.
      </p>
      <BodeSim />
    </main>
  );
}
