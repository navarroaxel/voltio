/**
 * Catalog of study notes and simulators, grouped by subject. Both index pages
 * (and nothing else) read it, so a new page is added here once.
 *
 * The topics follow the order of the course (Electrotecnia II, UTN FRBA), not
 * the order in which the pages were written.
 */

export type Kind = "apunte" | "simulador";

export interface Topic {
  id: string;
  title: string;
  /** one line under the heading */
  blurb: string;
}

export const TOPICS: Topic[] = [
  {
    id: "transitorios",
    title: "Régimen transitorio",
    blurb:
      "Respuesta natural y forzada de circuitos RC, RL y RLC; leyes de conmutación.",
  },
  {
    id: "laplace",
    title: "Transformada de Laplace",
    blurb:
      "Resolver circuitos con condiciones iniciales como ecuaciones algebraicas.",
  },
  {
    id: "transferencia",
    title: "Funciones de transferencia y bloques",
    blurb: "Polos, ceros y álgebra de diagramas de bloques.",
  },
  {
    id: "frecuencia",
    title: "Respuesta en frecuencia",
    blurb: "De s a jω, diagramas de Bode, resonancia y filtros.",
  },
  {
    id: "cuadripolos",
    title: "Cuadripolos",
    blurb: "Parámetros z, y, h, g y ABCD; equivalentes T y π; interconexión.",
  },
  {
    id: "simetricas",
    title: "Componentes simétricas",
    blurb:
      "Teorema de Fortescue, redes de secuencia y fallas asimétricas en redes.",
  },
];

export interface Entry {
  kind: Kind;
  href: string;
  title: string;
  desc: string;
  topic: Topic["id"];
}

export const ENTRIES: Entry[] = [
  // ── Régimen transitorio
  {
    kind: "apunte",
    href: "/notes/transitorios-primer-orden",
    title: "Transitorios de primer orden",
    desc: "Descarga y carga de RC y RL, constante de tiempo, solución natural más forzada y leyes de conmutación.",
    topic: "transitorios",
  },
  {
    kind: "apunte",
    href: "/notes/transitorios-rlc",
    title: "Transitorios RLC de segundo orden",
    desc: "Ecuación característica, amortiguamiento sobre, crítico y sub, escalón y excitación senoidal.",
    topic: "transitorios",
  },
  {
    kind: "simulador",
    href: "/simulators/transitorio-rlc",
    title: "Transitorio RLC y de primer orden",
    desc: "Elegí R, L, C y la excitación: polos, tipo de amortiguamiento y curva de la respuesta.",
    topic: "transitorios",
  },
  // ── Laplace
  {
    kind: "apunte",
    href: "/notes/transformada-de-laplace",
    title: "Transformada de Laplace y su inversa",
    desc: "Definición, propiedades, tabla de pares y antitransformada por fracciones parciales.",
    topic: "laplace",
  },
  {
    kind: "apunte",
    href: "/notes/circuitos-en-el-dominio-s",
    title: "Circuitos en el dominio s",
    desc: "Modelos de R, L y C con condiciones iniciales, y cómo resolver un transitorio de principio a fin.",
    topic: "laplace",
  },
  {
    kind: "simulador",
    href: "/simulators/laplace-inversa",
    title: "Antitransformada por fracciones parciales",
    desc: "Ingresá N(s) y D(s): polos, residuos y f(t) graficada.",
    topic: "laplace",
  },
  // ── Funciones de transferencia y bloques
  {
    kind: "apunte",
    href: "/notes/funcion-de-transferencia",
    title: "Función de transferencia, polos y ceros",
    desc: "Definición, las cuatro funciones de un circuito, polos, ceros, estabilidad y respuesta al escalón.",
    topic: "transferencia",
  },
  {
    kind: "apunte",
    href: "/notes/diagramas-de-bloques",
    title: "Diagramas de bloques",
    desc: "Elementos, álgebra de bloques, realimentación y cómo reducir un diagrama paso a paso.",
    topic: "transferencia",
  },
  {
    kind: "simulador",
    href: "/simulators/polos-y-ceros",
    title: "Polos, ceros y respuesta al escalón",
    desc: "Sistema de segundo orden: mapa de polos, escalón y módulo según ωn y δ.",
    topic: "transferencia",
  },
  // ── Respuesta en frecuencia
  {
    kind: "apunte",
    href: "/notes/respuesta-en-frecuencia",
    title: "Respuesta en frecuencia",
    desc: "Por qué s = jω, régimen permanente senoidal, Fourier y filtros básicos.",
    topic: "frecuencia",
  },
  {
    kind: "apunte",
    href: "/notes/diagramas-de-bode",
    title: "Diagramas de Bode",
    desc: "Forma de Bode, factores elementales, trazado asintótico, fase no mínima y resonancia.",
    topic: "frecuencia",
  },
  {
    kind: "simulador",
    href: "/simulators/bode",
    title: "Diagrama de Bode",
    desc: "Cargá ceros, polos y ganancia: curva real, asíntotas y fase.",
    topic: "frecuencia",
  },
  // ── Cuadripolos
  {
    kind: "apunte",
    href: "/notes/cuadripolos-parametros",
    title: "Cuadripolos: parámetros",
    desc: "Reciprocidad, parámetros z, y, h, g y ABCD, y cómo pasar de uno a otro.",
    topic: "cuadripolos",
  },
  {
    kind: "apunte",
    href: "/notes/cuadripolos-equivalentes-e-interconexion",
    title: "Equivalentes e interconexión de cuadripolos",
    desc: "Circuitos T y π, conexión en cascada, serie y paralelo, impedancias iterativas e imagen.",
    topic: "cuadripolos",
  },
  {
    kind: "simulador",
    href: "/simulators/cuadripolos",
    title: "Parámetros de un cuadripolo",
    desc: "Los seis juegos de parámetros de un T o un π, y los medidos en vacío y cortocircuito.",
    topic: "cuadripolos",
  },
  // ── Componentes simétricas
  {
    kind: "apunte",
    href: "/notes/teorema-de-fortescue",
    title: "Teorema de Fortescue",
    desc: "Secuencias directa, inversa y homopolar, operador a, matriz de transformación y potencia.",
    topic: "simetricas",
  },
  {
    kind: "apunte",
    href: "/notes/redes-de-secuencia",
    title: "Impedancias y redes de secuencia",
    desc: "Carga desequilibrada con y sin neutro, generadores, líneas, motores y transformadores.",
    topic: "simetricas",
  },
  {
    kind: "apunte",
    href: "/notes/fallas-asimetricas",
    title: "Fallas asimétricas",
    desc: "Monofásica a tierra, bifásica aislada y a tierra, y pérdida de una fase.",
    topic: "simetricas",
  },
  {
    kind: "simulador",
    href: "/simulators/componentes-simetricas",
    title: "Componentes simétricas de una terna",
    desc: "Descomponé tres fasores en secuencia 0, 1 y 2, y resolvé una carga desequilibrada.",
    topic: "simetricas",
  },
  {
    kind: "simulador",
    href: "/simulators/fallas-asimetricas",
    title: "Fallas asimétricas",
    desc: "Corrientes de falla y de secuencia según el tipo de cortocircuito.",
    topic: "simetricas",
  },
];

/** Entries of one kind, grouped by topic in the order of TOPICS; empty topics are left out. */
export function entriesByTopic(kind: Kind) {
  return TOPICS.map((topic) => ({
    topic,
    entries: ENTRIES.filter((e) => e.kind === kind && e.topic === topic.id),
  })).filter((g) => g.entries.length > 0);
}

/** A laboratory practice (TP): the test done in the lab, the report and the oral defence. */
export interface Lab {
  href: string;
  number: number;
  title: string;
  desc: string;
}

export const LABS: Lab[] = [
  {
    href: "/labs/componentes-simetricas",
    number: 1,
    title: "Componentes simétricas",
    desc: "Corrientes de secuencia de una carga desequilibrada sin neutro: circuito, cálculo ideal y qué se mide.",
  },
];
