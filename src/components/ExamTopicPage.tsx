import { Defense } from "@/components/Defense";
import { NoteSection, NotePage } from "@/components/Note";
import { EXAM_THEORY } from "@/content/exam-theory";
import { TOPICS, type Topic } from "@/lib/catalog";

/** Exam questions and exercises of one topic: statement, answer and reasoning. */
export function ExamTopicPage({ topic }: { topic: Topic["id"] }) {
  const t = TOPICS.find((x) => x.id === topic);
  if (!t) throw new Error(`unknown topic ${topic}`);
  const questions = EXAM_THEORY[topic];
  return (
    <NotePage
      back={{ href: "/exams", label: "Exámenes" }}
      title={`Exámenes · ${t.title}`}
      intro={`Preguntas teóricas y ejercicios que se tomaron en parciales y finales de este tema, con la respuesta y el razonamiento. ${t.blurb}`}
    >
      <NoteSection
        title={`${questions.length} ${questions.length === 1 ? "punto" : "puntos"}`}
      >
        <Defense items={questions} />
      </NoteSection>
    </NotePage>
  );
}
