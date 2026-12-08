import type { Metadata } from "next";
import Link from "next/link";
import {
  FirstOrderCard,
  SeriesRlcCard,
} from "@/components/simulators/TransientCards";

export const metadata: Metadata = {
  title: "Transitorio RLC y de primer orden",
  description:
    "Simulador de transitorios: constante de tiempo de RC y RL, y respuesta del RLC serie con sus raíces, el tipo de amortiguamiento y la resistencia crítica.",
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
        Transitorio RLC y de primer orden
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Elegí el circuito y las condiciones iniciales. En primer orden mirá cómo
        la curva se acerca al valor final cada constante de tiempo. En el RLC
        serie mirá las raíces, el caso de amortiguamiento y qué pasa cuando
        pasás por la resistencia crítica.
      </p>
      <div className="space-y-6">
        <FirstOrderCard />
        <SeriesRlcCard />
      </div>
    </main>
  );
}
