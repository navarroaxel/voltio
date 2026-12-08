import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Régimen transitorio",
  description:
    "Preguntas y ejercicios de parciales y finales de régimen transitorio, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="transitorios" />;
}
