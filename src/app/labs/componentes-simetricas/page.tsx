import type { Metadata } from "next";
import { Defense } from "@/components/Defense";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { Rich } from "@/components/Tex";
import { StarLoadDiagram } from "@/components/diagrams/SequenceNetworks";
import { abs, argDeg, c, div } from "@/lib/complex";
import { fmt, texNum } from "@/lib/format";
import {
  balancedSource,
  solveStarSequence,
  type Triplet,
} from "@/lib/sequence";

export const metadata: Metadata = {
  title: "TP 1 · Componentes simétricas",
  description:
    "Trabajo práctico 1 de Electrotecnia II: corrientes de secuencia de una carga desequilibrada sin neutro, circuito, cálculo ideal, comparación con lo medido y preguntas de la defensa.",
};

// ---------------------------------------------------------------------------
// Ideal calculation, all with the course engine (lib/sequence.ts)
// ---------------------------------------------------------------------------
const W = 2 * Math.PI * 50;
const ZR = c(140, 0);
const ZS = div(c(1, 0), c(1 / 140, W * 24e-6)); // 140 Ω ∥ 24 µF
const ZT = c(0, -1 / (W * 16e-6)); // 16 µF
const LOAD: Triplet = [ZR, ZS, ZT];
const direct = solveStarSequence({
  e: balancedSource(120, "direct"),
  z: LOAD,
  zn: null,
});
const polar = (z: { re: number; im: number }, d = 3) =>
  String.raw`${texNum(abs(z), d)}\angle${texNum(argDeg(z), 2)}^\circ`;

interface Row {
  tex: string;
  unit: string;
  calc: number;
  meas: number;
  dec: number;
}
const ROWS: Row[] = [
  { tex: "E_R", unit: "V", calc: 120, meas: 120.9, dec: 1 },
  { tex: "E_S", unit: "V", calc: 120, meas: 120.4, dec: 1 },
  { tex: "E_T", unit: "V", calc: 120, meas: 120.2, dec: 1 },
  { tex: "I_R", unit: "A", calc: abs(direct.i[0]), meas: 1.23, dec: 3 },
  { tex: "I_S", unit: "A", calc: abs(direct.i[1]), meas: 0.42, dec: 3 },
  { tex: "I_T", unit: "A", calc: abs(direct.i[2]), meas: 0.88, dec: 3 },
  { tex: "U_R", unit: "V", calc: abs(direct.u[0]), meas: 164.3, dec: 1 },
  { tex: "U_S", unit: "V", calc: abs(direct.u[1]), meas: 48.4, dec: 1 },
  { tex: "U_T", unit: "V", calc: abs(direct.u[2]), meas: 177.9, dec: 1 },
  { tex: "U_{o'o}", unit: "V", calc: abs(direct.uoo), meas: 74.9, dec: 1 },
  { tex: "I_{a1}", unit: "A", calc: abs(direct.i012[1]), meas: 0.73, dec: 3 },
  { tex: "I_{a2}", unit: "A", calc: abs(direct.i012[2]), meas: 0.47, dec: 3 },
];

export default function Page() {
  return (
    <NotePage
      back={{ href: "/labs", label: "Labs" }}
      title="TP 1 · Componentes simétricas"
      intro="Se arma una carga trifásica desequilibrada sin neutro y se miden las componentes simétricas de las corrientes de línea. Acá está qué se hace, el cálculo ideal para compararlo con lo medido, y las preguntas de la defensa."
    >
      <NoteSection title="1 · Objetivo">
        <P>
          {String.raw`Medir, y así comprobar que existen, las componentes simétricas de la corriente en un circuito trifásico desequilibrado sin neutro físico. La corriente de secuencia directa $\underline I_{a1}$ y la inversa $\underline I_{a2}$ se miden y se comparan con las que resultan de resolver el circuito con componentes simétricas; la homopolar es nula por no haber neutro.`}
        </P>
        <P>
          {String.raw`Teoría de base: el teorema de Fortescue y las ecuaciones de la carga desequilibrada (apuntes en los accesos de abajo).`}
        </P>
        <div>
          <TryIt href="/notes/teorema-de-fortescue">Teorema de Fortescue</TryIt>
          <TryIt href="/notes/redes-de-secuencia">Redes de secuencia</TryIt>
          <TryIt href="/simulators/componentes-simetricas">
            Simulador (preset «Laboratorio»)
          </TryIt>
        </div>
      </NoteSection>

      <NoteSection title="2 · Circuito y equipos">
        <P>
          {String.raw`Una fuente trifásica de 120 V de fase (se ajusta con un autotransformador, midiendo la tensión de línea con un voltímetro) alimenta una carga en estrella sin conectar el neutro. Cada fase es distinta, a 50 Hz:`}
        </P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Fase R: una resistencia de $140\ \Omega$.`}</P>
          </li>
          <li>
            <P>
              {String.raw`Fase S: la misma resistencia de $140\ \Omega$ en paralelo con un capacitor de $24\ \mu$F.`}
            </P>
          </li>
          <li>
            <P>{String.raw`Fase T: un capacitor de $16\ \mu$F.`}</P>
          </li>
        </ul>
        <StarLoadDiagram neutral={false} />
        <p className="text-xs text-muted">
          Esquema del circuito de potencia: fuente en estrella, carga en
          estrella con las tres impedancias distintas y sin conductor de neutro.
          El circuito auxiliar de medida de las componentes (con los
          transformadores de corriente) está en el informe del grupo.
        </p>
        <P>
          {String.raw`Equipos: autotransformador; resistores y capacitores de décadas (los capacitores con pasos de 4 y de 8 $\mu$F); inductores de núcleo de aire calibrados a 0,03 H para el circuito de medida; transformadores de corriente y amperímetros analógicos; un multímetro digital y una pinza amperométrica.`}
        </P>
      </NoteSection>

      <NoteSection title="3 · Procedimiento">
        <ol className="ml-5 list-decimal space-y-1">
          <li>
            <P>
              Regular el autotransformador y verificar la tensión de línea con
              el voltímetro.
            </P>
          </li>
          <li>
            <P>
              Comprobar con el multímetro los valores de resistencias e
              impedancias de las ramas antes de conectar.
            </P>
          </li>
          <li>
            <P>
              Medir las tensiones de fase de la fuente y las tensiones sobre
              cada impedancia con un voltímetro analógico, y la tensión entre
              los centros de estrella.
            </P>
          </li>
          <li>
            <P>
              Medir las tres corrientes de línea y, con el circuito auxiliar,
              las componentes de secuencia directa e inversa con un amperímetro
              analógico.
            </P>
          </li>
          <li>
            <P>
              Calcular con valores ideales y comparar con lo medido. Anotar la
              secuencia de fases de la fuente: invertirla cambia el resultado.
            </P>
          </li>
        </ol>
      </NoteSection>

      <NoteSection title="4 · Cálculo ideal">
        <P>
          {String.raw`Fuente equilibrada de secuencia directa: $\underline E_R=120\angle0^\circ$, $\underline E_S=120\angle{-120^\circ}$, $\underline E_T=120\angle120^\circ$ V, es decir $\underline E_{a0}=\underline E_{a2}=0$ y $\underline E_{a1}=120\angle0^\circ$ V. Impedancias de fase a 50 Hz:`}
        </P>
        <Eq
          tex={String.raw`\underline Z_R=140\ \Omega\qquad \underline Z_S=\frac{140\cdot(-j132{,}6)}{140-j132{,}6}=96{,}283\angle{-46{,}55^\circ}\ \Omega\qquad \underline Z_T=-j198{,}94=198{,}94\angle{-90^\circ}\ \Omega`}
        />
        <P>
          {String.raw`(con $X_C=1/(\omega C)$: $132{,}6\ \Omega$ para $24\ \mu$F y $198{,}94\ \Omega$ para $16\ \mu$F). Impedancias de secuencia de la carga, ecuación (3) del apunte de redes de secuencia:`}
        </P>
        <Eq
          tex={`\\underline Z_{a0}=${polar(direct.z.z0, 2)}\\ \\Omega\\quad \\underline Z_{a1}=${polar(direct.z.z1, 2)}\\ \\Omega\\quad \\underline Z_{a2}=${polar(direct.z.z2, 2)}\\ \\Omega`}
        />
        <P>
          {String.raw`Sin neutro, $\underline I_{a0}=0$ y quedan las ecuaciones (5) del apunte: $\underline E_{a1}=\underline I_{a1}\underline Z_{a0}+\underline I_{a2}\underline Z_{a2}$, $0=\underline I_{a1}\underline Z_{a1}+\underline I_{a2}\underline Z_{a0}$, $\underline U_{o'o}=-\underline I_{a1}\underline Z_{a2}-\underline I_{a2}\underline Z_{a1}$. Resolviendo:`}
        </P>
        <Eq
          tex={`\\underline I_{a1}=${polar(direct.i012[1], 4)}\\ \\text{A}\\quad \\underline I_{a2}=${polar(direct.i012[2], 4)}\\ \\text{A}\\quad \\underline U_{o'o}=${polar(direct.uoo, 2)}\\ \\text{V}`}
        />
        <Eq
          tex={`\\underline I_R=${polar(direct.i[0], 4)}\\quad \\underline I_S=${polar(direct.i[1], 4)}\\quad \\underline I_T=${polar(direct.i[2], 4)}\\ \\text{A}`}
        />
        <Eq
          tex={`\\underline U_R=${polar(direct.u[0], 2)}\\quad \\underline U_S=${polar(direct.u[1], 2)}\\quad \\underline U_T=${polar(direct.u[2], 2)}\\ \\text{V}`}
        />
        <Callout title="Valores del informe vs. los de este cálculo">
          <P>
            {String.raw`El informe del grupo imprime valores muy parecidos pero no idénticos (por ejemplo $\underline U_{o'o}=86{,}595$ V y $\underline U_T=190{,}210$ V, contra $86{,}598$ V y $190{,}217$ V acá): son diferencias en la cuarta cifra por redondeos intermedios. Los números de esta página salen del motor de cálculo del sitio, que resuelve las mismas ecuaciones sin redondear, y se verificó que coincide con el método directo en fases (Millman).`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="5 · Calculado vs. medido">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th>Magnitud</th>
                <th>Calculado</th>
                <th>Medido</th>
                <th>Error (%)</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.tex}>
                  <td>
                    <Rich text={`$${r.tex}$ (${r.unit})`} />
                  </td>
                  <td className="font-mono tabular-nums">
                    {fmt(r.calc, r.dec)}
                  </td>
                  <td className="font-mono tabular-nums">
                    {fmt(r.meas, r.dec)}
                  </td>
                  <td className="font-mono tabular-nums">
                    {fmt((Math.abs(r.meas - r.calc) / r.calc) * 100, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">
          <Rich text="Error relativo $=|\text{medido}-\text{calculado}|/\text{calculado}$, con el calculado de esta página. Las tensiones de fuente se comparan con 120 V ideales. En $I_R$ el informe imprime 4,06 %; con los números de la tabla da 3,2 %. El resto coincide con el informe salvo redondeos de la última cifra." />
        </p>
        <P>
          {String.raw`Con las tensiones de fase medidas y los ángulos ideales, las componentes de la fuente resultan $\underline E_{a1}=120{,}50$ V y $\underline E_{a0}=\underline E_{a2}=0{,}208$ V: el sistema de tensiones es prácticamente de secuencia directa pura (la inversa y la homopolar son el 0,17 % de la directa), lo que indica que el suministro no presenta anomalías y el desequilibrio de las corrientes viene de la carga.`}
        </P>
      </NoteSection>

      <NoteSection title="6 · Conclusiones">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>
              {String.raw`Las componentes de secuencia directa e inversa de la corriente existen y se miden: $I_{a1}=0{,}73$ A y $I_{a2}=0{,}47$ A, contra 0,797 A y 0,451 A calculadas (errores de 8,4 % y 4,2 %). La homopolar es cero porque no hay neutro.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Los errores, en particular el 18 % en $U_S$ y el 13,5 % en $U_{o'o}$, se atribuyen al desgaste de los elementos y al error sistemático de lectura: los resistores tenían un valor que fluctuaba al medirlo, los inductores del circuito de medida no eran a medida (su inductancia se ajustó introduciendo parcialmente una barra de hierro) y los instrumentos eran analógicos. $U_S$ y $U_{o'o}$ fueron las más afectadas, probablemente porque dependen de diferencias pequeñas entre impedancias muy distintas.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`La secuencia de fases importa. Con la misma carga y la fuente en secuencia inversa, el motor de cálculo da $I_{a1}=0{,}545$ A e $I_{a2}=0{,}797$ A: la inversa pasa a valer lo que valía la directa. El intercambio es exacto si además se permutan las fases S y T de la carga ($I_{a1}\leftrightarrow I_{a2}$); con la carga sin tocar la directa cambia a 0,545 A y no a 0,451 A, porque $\underline Z_{a1}\neq\underline Z_{a2}$.`}
            </P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="7 · Qué incluir en el informe">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>
              Objetivo, el enunciado del teorema de Fortescue y el sistema de
              ecuaciones de transformación con el operador a.
            </P>
          </li>
          <li>
            <P>
              Esquema del circuito de potencia y del de medida, con la lista de
              equipos y su clase y alcance.
            </P>
          </li>
          <li>
            <P>
              Tabla de lecturas (tensiones de fuente, corrientes de línea,
              tensiones en la carga, tensión entre centros de estrella,
              corrientes de secuencia) y de impedancias medidas con el
              multímetro.
            </P>
          </li>
          <li>
            <P>
              Cálculo ideal completo: impedancias de fase y de secuencia,
              ecuaciones planteadas, resultados en módulo y ángulo, y los
              fasoriales.
            </P>
          </li>
          <li>
            <P>
              Tabla calculado vs. medido con error relativo; las componentes
              simétricas de las tensiones de fuente medidas, y el análisis de
              errores.
            </P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="8 · Preguntas de la defensa">
        <Defense
          items={[
            {
              question:
                "¿Por qué en este circuito no hay corriente de secuencia homopolar?",
              answer:
                "Porque el neutro de la carga no está conectado: la suma de las corrientes de línea es cero.",
              why: [
                String.raw`$\underline I_{a0}=\tfrac13(\underline I_a+\underline I_b+\underline I_c)$.`,
                String.raw`Sin conductor de neutro, la primera ley de Kirchhoff en el centro de estrella de la carga da $\underline I_a+\underline I_b+\underline I_c=0$.`,
                String.raw`Entonces $\underline I_{a0}=0$ y sólo hay directa e inversa. Con el neutro cerrado ($\underline Z_n=0$), este circuito tendría $\underline I_n=3\underline I_{a0}=1{,}65$ A.`,
              ],
              see: {
                href: "/notes/redes-de-secuencia",
                label: "Redes de secuencia",
              },
            },
            {
              question:
                "Si el sistema de tensiones es equilibrado, ¿por qué las corrientes tienen componente inversa?",
              answer:
                "Porque la carga es desequilibrada: sus impedancias de secuencia cruzadas acoplan la directa con la inversa.",
              why: [
                String.raw`Una carga equilibrada tiene $\underline Z_{a1}=\underline Z_{a2}=0$ y las secuencias no se acoplan: una fuente de directa da corriente sólo de directa.`,
                String.raw`Acá $\underline Z_{a1}=63{,}94\angle91{,}45^\circ\ \Omega$ y $\underline Z_{a2}=77{,}28\angle19{,}42^\circ\ \Omega$ no son nulas, y $0=\underline I_{a1}\underline Z_{a1}+\underline I_{a2}\underline Z_{a0}$ obliga a que $\underline I_{a2}\neq0$.`,
              ],
              see: {
                href: "/notes/redes-de-secuencia",
                label: "Redes de secuencia",
              },
            },
            {
              question:
                "¿Qué pasa con las componentes si se invierte la secuencia de fases de la fuente?",
              answer:
                "La corriente de inversa pasa a valer lo que valía la de directa (0,797 A); la directa pasa a 0,545 A.",
              why: [
                String.raw`Con la fuente inversa, $\underline E_{a2}=120$ V y $\underline E_{a1}=0$: las ecuaciones de la carga son las mismas pero con el término fuente en la otra secuencia.`,
                String.raw`El intercambio $\underline I_{a1}\leftrightarrow\underline I_{a2}$ es exacto sólo si además se permutan dos fases de la carga; sin tocar la carga, $\underline Z_{a1}\neq\underline Z_{a2}$ hace que los valores cambien.`,
              ],
              see: {
                href: "/notes/teorema-de-fortescue",
                label: "Teorema de Fortescue",
              },
            },
            {
              question:
                "¿Qué es la tensión entre centros de estrella $U_{o'o}$ y cómo se calcula?",
              answer:
                "Es la tensión del punto neutro de la carga respecto del neutro de la fuente; sin neutro vale $\\underline E_{a0}-\\underline U_{a0}$.",
              why: [
                String.raw`De las ecuaciones de malla $\underline E_k=\underline I_k\underline Z_k+\underline U_{o'o}$, sumando las tres sale $\underline E_{a0}=\underline U_{a0}+\underline U_{o'o}$.`,
                String.raw`Con $\underline E_{a0}=0$ y $\underline U_{a0}=\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1}$ resulta $\underline U_{o'o}=-(\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1})=86{,}6\angle{-106{,}6^\circ}$ V.`,
              ],
              see: {
                href: "/notes/redes-de-secuencia",
                label: "Redes de secuencia",
              },
            },
            {
              question:
                "Las tensiones de fase medidas son 120,9, 120,4 y 120,2 V: ¿qué componentes tiene la fuente y qué indica?",
              answer:
                "Prácticamente sólo secuencia directa (120,5 V); la homopolar y la inversa valen 0,21 V, el 0,17 %.",
              why: [
                String.raw`Se calculan con la transformación de Fortescue suponiendo los ángulos ideales (los fasores medidos sólo tenían módulo).`,
                String.raw`Que la inversa y la homopolar sean tan chicas significa que la fuente es de buena calidad: el desequilibrio de corrientes lo causa la carga, no la alimentación.`,
              ],
              see: {
                href: "/notes/teorema-de-fortescue",
                label: "Teorema de Fortescue",
              },
            },
            {
              question:
                "¿Cuáles son las principales fuentes de error en la comparación y cuál de las magnitudes se desvió más?",
              answer:
                "El desgaste de los resistores, los inductores del circuito de medida ajustados a mano y los instrumentos analógicos; la mayor desviación fue $U_S$ (18 %).",
              why: [
                String.raw`Los resistores de décadas tenían una resistencia que fluctuaba al medirla, y los inductores de $0{,}03$ H se ajustaron con una barra de hierro, por lo que no eran los valores nominales.`,
                String.raw`Las lecturas analógicas tienen error de apreciación del orden de la división. $U_S=I_SZ_S$ es la caída de una corriente chica (0,43 A) sobre la rama con el paralelo, así que un pequeño error de corriente o de impedancia pesa mucho en el porcentaje.`,
              ],
            },
          ]}
        />
      </NoteSection>
    </NotePage>
  );
}
