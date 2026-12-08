import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Cuadripolos",
  description:
    "Preguntas y ejercicios de parciales y finales de cuadripolos, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="cuadripolos" />;
}
