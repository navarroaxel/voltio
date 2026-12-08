import type { DefenseQuestion } from "@/components/Defense";
import type { Topic } from "@/lib/catalog";
import { CUADRIPOLOS } from "./cuadripolos";
import { FRECUENCIA } from "./frecuencia";
import { LAPLACE } from "./laplace";
import { SIMETRICAS } from "./simetricas";
import { TRANSFERENCIA } from "./transferencia";
import { TRANSITORIOS } from "./transitorios";

/** Questions and exercises asked in exams, by topic id (see `TOPICS` in `lib/catalog`). */
export const EXAM_THEORY: Record<Topic["id"], DefenseQuestion[]> = {
  transitorios: TRANSITORIOS,
  laplace: LAPLACE,
  transferencia: TRANSFERENCIA,
  frecuencia: FRECUENCIA,
  cuadripolos: CUADRIPOLOS,
  simetricas: SIMETRICAS,
};

/** Route of the exam page of each topic. */
export const EXAM_SLUGS: Record<Topic["id"], string> = {
  transitorios: "transitorios",
  laplace: "laplace",
  transferencia: "funciones-de-transferencia",
  frecuencia: "respuesta-en-frecuencia",
  cuadripolos: "cuadripolos",
  simetricas: "componentes-simetricas",
};

export const examHref = (id: Topic["id"]) => `/exams/${EXAM_SLUGS[id]}`;
