import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Laplace",
  description:
    "Preguntas y ejercicios de parciales y finales de laplace, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="laplace" />;
}
