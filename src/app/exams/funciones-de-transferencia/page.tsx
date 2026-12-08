import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Funciones de transferencia",
  description:
    "Preguntas y ejercicios de parciales y finales de funciones de transferencia, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="transferencia" />;
}
