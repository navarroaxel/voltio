import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Respuesta en frecuencia",
  description:
    "Preguntas y ejercicios de parciales y finales de respuesta en frecuencia, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="frecuencia" />;
}
