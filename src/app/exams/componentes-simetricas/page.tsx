import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Componentes simétricas",
  description:
    "Preguntas y ejercicios de parciales y finales de componentes simétricas, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="simetricas" />;
}
