import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import {
  BlockElementsFigure,
  BlockExercise1Original,
  BlockExercise1Reduced,
  BlockFeedbackFigure,
  BlockParallelFigure,
  BlockPickoffMoveFigure,
  BlockRCFigure,
  BlockRLCFigure,
  BlockSeriesFigure,
  BlockSummerMoveFigure,
} from "@/components/diagrams/BlockFigures";

export const metadata: Metadata = {
  title: "Diagramas de bloques",
  description:
    "Elementos de un diagrama de bloques, álgebra de bloques, realimentación y reducción paso a paso de un diagrama completo.",
};

export default function Page() {
  return (
    <NotePage
      title="Diagramas de bloques"
      intro="Cualquier sistema lineal se dibuja como bloques, sumadores y puntos de ramificación. Acá están las reglas para simplificarlo, un ejercicio reducido paso a paso y cómo dibujar el diagrama de un circuito."
    >
      <NoteSection title="1 · Elementos">
        <P>{String.raw`Un elemento que, frente a una excitación, entrega una respuesta se representa con un bloque caracterizado por su función de transferencia. Un sistema es una combinación de bloques vinculados. Los elementos son:`}</P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`el bloque: $Y(s)=G(s)U(s)$, la señal solo va en el sentido de la flecha;`}</P>
          </li>
          <li>
            <P>{String.raw`el punto suma (detector de error o comparador), con un signo en cada entrada;`}</P>
          </li>
          <li>
            <P>{String.raw`el punto de ramificación, que lleva la misma señal a varios destinos sin modificarla.`}</P>
          </li>
        </ul>
        <BlockElementsFigure />
      </NoteSection>

      <NoteSection title="2 · Álgebra de bloques">
        <P>{String.raw`Un diagrama complicado, con varios lazos, se simplifica con reordenamientos que no cambian la relación entrada-salida.`}</P>
        <P>{String.raw`Serie. Con $Y_1=G_1U$ e $Y=G_2Y_1$ resulta $Y=G_1G_2U$.`}</P>
        <BlockSeriesFigure />
        <P>{String.raw`Paralelo. Las ramas parten de la misma señal y se suman: $Y=(G_1\pm G_2)U$.`}</P>
        <BlockParallelFigure />
        <P>{String.raw`Realimentación. Con $E=U\mp HY$ e $Y=GE$ resulta $Y=GU\mp GHY$, de donde:`}</P>
        <Eq
          tex="T(s)=\frac{Y}{U}=\frac{G}{1\pm GH}\qquad\text{(+ en el denominador: realimentación negativa)}"
          n="1"
        />
        <BlockFeedbackFigure />
        <P>{String.raw`El producto $GH$ es la ganancia de lazo abierto. Con realimentación unitaria ($H=1$): $T=G/(1+G)$.`}</P>
        <P>{String.raw`Mover un punto de ramificación. Si pasa de antes a después de $G$, la rama que seguía llevando la señal de entrada necesita $1/G$; en sentido contrario necesita $G$.`}</P>
        <BlockPickoffMoveFigure />
        <P>{String.raw`Mover un sumador. Si pasa de antes a después de $G$, la otra entrada debe atravesar $G$ ($Y=G(X_1+X_2)=GX_1+GX_2$); en sentido contrario debe dividirse por $G$.`}</P>
        <BlockSummerMoveFigure />
        <P>{String.raw`Dos sumadores consecutivos pueden intercambiarse (la suma es conmutativa), pero hay que conservar los signos de cada entrada.`}</P>
      </NoteSection>

      <NoteSection title="3 · Reducción paso a paso: ejercicio 1">
        <P>{String.raw`Diagrama del ejercicio de la cátedra: el lazo $G_2$–$H_2$ interior (realimentación positiva), la rama directa en paralelo que une la salida de $G_1$ con el último sumador, y el lazo $G_3$–$H_3$ (positivo) en la realimentación principal, que es negativa.`}</P>
        <BlockExercise1Original />
        <P>{String.raw`Paso 1. Lazo interior: $G_2/(1-G_2H_2)$. En paralelo con la rama directa (que vale 1) da $1+G_2/(1-G_2H_2)$, y en serie con $G_1$:`}</P>
        <Eq tex="G_1\left[1+\frac{G_2}{1-G_2H_2}\right]=\frac{G_1(1-G_2H_2+G_2)}{1-G_2H_2}" />
        <P>{String.raw`Paso 2. Lazo de realimentación: $G_3/(1-G_3H_3)$.`}</P>
        <BlockExercise1Reduced />
        <P>{String.raw`Paso 3. Lazo principal negativo, $T=G/(1+GH)$ con $G$ el camino directo y $H$ el de retorno:`}</P>
        <Eq
          tex="T=\frac{G_1(1-G_2H_2+G_2)(1-G_3H_3)}{(1-G_2H_2)(1-G_3H_3)+G_1G_3(1-G_2H_2+G_2)}"
          n="2"
        />
        <P>{String.raw`Este resultado se verificó numéricamente (a varias frecuencias) contra la solución directa de las ecuaciones de nodos del diagrama.`}</P>
      </NoteSection>

      <NoteSection title="4 · Reducción paso a paso: ejercicio 2">
        <P>{String.raw`Sumador de entrada con tres señales: $R$ (+), la realimentación $H_2$ tomada antes de $G_4$ (−) y $H_1$ tomada de la salida (−). Las ramas $G_1+G_2$ y $G_2+G_3$ salen del error $e$; $G_4$ y $G_5$ completan el camino.`}</P>
        <ol className="ml-5 list-decimal space-y-1">
          <li>
            <P>{String.raw`Los bloques $G_1$, $G_2$ en paralelo dan $G_1+G_2$; $G_2$, $G_3$ dan $G_2+G_3$.`}</P>
          </li>
          <li>
            <P>{String.raw`El punto de ramificación de $H_2$ está antes de $G_4$: se lo corre después de $G_4$ y la rama necesita $1/G_4$, o sea queda $H_2/G_4$.`}</P>
          </li>
          <li>
            <P>{String.raw`Lazo interior: $(G_1+G_2)G_4/[1+(G_1+G_2)H_2]$.`}</P>
          </li>
          <li>
            <P>{String.raw`El sumador antes de $G_5$ con la rama $(G_2+G_3)/[(G_1+G_2)G_4]$ equivale a $1+(G_2+G_3)/[(G_1+G_2)G_4]$ en serie.`}</P>
          </li>
          <li>
            <P>{String.raw`Lazo principal con $H_1$:`}</P>
          </li>
        </ol>
        <Eq
          tex="\frac{Y}{R}=\frac{[(G_1+G_2)G_4+(G_2+G_3)]\,G_5}{1+(G_1+G_2)H_2+[(G_1+G_2)G_4+(G_2+G_3)]\,G_5H_1}"
          n="3"
        />
        <P>{String.raw`También verificado con las ecuaciones de nodos.`}</P>
      </NoteSection>

      <NoteSection title="5 · Diagrama de bloques de un circuito">
        <P>{String.raw`Se escriben las ecuaciones de Kirchhoff y de los elementos y cada una se dibuja como bloque: el sumador es la ley de tensiones, la resistencia es una ganancia, y L y C son integradores. En el RC serie: $i=(u-v_C)/R$ y $v_C=\frac{1}{C}\int i\,dt$.`}</P>
        <BlockRCFigure />
        <P>{String.raw`Camino directo $G=\frac{1}{R}\cdot\frac{1}{Cs}=\frac{1}{RCs}$ con realimentación unitaria: $T=G/(1+G)=1/(1+RCs)$.`}</P>
        <P>{String.raw`En el RLC serie: $Ls\,I=U-RI-V_C$ y $V_C=I/(Cs)$. El lazo interior (bloque $1/(Ls)$ con $R$) da $1/(Ls+R)$. Luego $G=\frac{1}{(Ls+R)Cs}$ y, con realimentación unitaria:`}</P>
        <BlockRLCFigure />
        <Eq tex="T=\frac{G}{1+G}=\frac{1}{LCs^2+RCs+1}" n="4" />
        <P>{String.raw`Ambos resultados coinciden con los de la nota de función de transferencia y están verificados en las pruebas.`}</P>
      </NoteSection>

      <NoteSection title="6 · Qué se pregunta en los exámenes">
        <Callout title="Diagrama mínimo y orden de reducción">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`El diagrama mínimo tiene tantos integradores como el orden del sistema: un RC lleva uno, un RLC dos.`}</P>
            </li>
            <li>
              <P>{String.raw`Orden de reducción: (1) resolver los lazos interiores, (2) separar puntos de ramificación y sumadores cruzados moviéndolos con $G$ o $1/G$, (3) combinar series y paralelos, (4) cerrar el lazo principal.`}</P>
            </li>
            <li>
              <P>{String.raw`Cuidar el signo de la realimentación: el signo del denominador es el opuesto al del sumador.`}</P>
            </li>
            <li>
              <P>{String.raw`Al mover un punto, la rama modificada es la que tiene que seguir llevando la señal original.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/notes/funcion-de-transferencia">
          Función de transferencia
        </TryIt>
        <TryIt href="/simulators/polos-y-ceros">
          Simulador de polos y ceros
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
