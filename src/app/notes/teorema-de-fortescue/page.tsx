import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { SequenceDecomposition } from "@/components/diagrams/SequencePhasorPlot";

export const metadata: Metadata = {
  title: "Teorema de Fortescue",
  description:
    "Componentes simétricas: secuencias directa, inversa y homopolar, operador a, matriz de transformación, relaciones de fase y línea, y potencia en componentes de secuencia.",
};

export default function Page() {
  return (
    <NotePage
      title="Teorema de Fortescue"
      intro="Un sistema trifásico desequilibrado se reemplaza por tres sistemas equilibrados que se resuelven por separado. Acá está el enunciado, la matriz de transformación, cómo se deducen las componentes, la relación entre magnitudes de fase y de línea, y la potencia."
    >
      <NoteSection title="1 · Qué dice el teorema">
        <P>
          {String.raw`El método lo desarrolló Charles L. Fortescue y lo presentó en 1918 en la 34.ª reunión anual del AIEE (hoy IEEE). Hasta entonces, un desequilibrio (una falla, una carga mal repartida) obligaba a plantear las tres fases por separado y con acoples entre ellas. Fortescue mostró que ese problema se desarma en tres problemas equilibrados.`}
        </P>
        <Callout title="Enunciado">
          <P>
            {String.raw`Un sistema trifásico asimétrico de magnitudes eléctricas puede reemplazarse por tres sistemas trifásicos simétricos equivalentes: un sistema homopolar simétrico y equilibrado, más un sistema trifásico simétrico y equilibrado de secuencia directa, más un sistema trifásico simétrico y equilibrado de secuencia inversa.`}
          </P>
        </Callout>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>
              {String.raw`Directa (1): tres fasores de igual módulo, desfasados 120° y que giran en el orden $a\to b\to c$ (con $b$ atrasado 120° respecto de $a$).`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Inversa (2): tres fasores de igual módulo y desfasados 120°, pero en el orden $a\to c\to b$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Homopolar (0): tres fasores iguales, en fase entre sí.`}
            </P>
          </li>
        </ul>
        <P>
          {String.raw`¿Por qué se puede? Porque el sistema es lineal e invariante en el tiempo: está formado por máquinas, transformadores, líneas y cargas (en estrella o en triángulo) que se modelan con impedancias constantes. En un sistema lineal vale la superposición: la respuesta a las tensiones y corrientes desequilibradas es la suma de las respuestas a cada una de las tres ternas simétricas. Se calcula cada respuesta por separado y se suman los efectos.`}
        </P>
        <P>
          {String.raw`Hay dos propiedades que hacen útil al método. Cada sistema de secuencia es simétrico y equilibrado, así que alcanza con trabajar una fase (la $a$) y las otras dos se obtienen girándola. Y en una red equilibrada las secuencias no se acoplan entre sí: la caída de tensión de una secuencia depende sólo de la corriente de esa secuencia.`}
        </P>
      </NoteSection>

      <NoteSection title="2 · El operador a y la transformación">
        <P>
          {String.raw`Para girar un fasor 120° sin cambiarle el módulo se usa el operador $a=1\angle 120^\circ=e^{j120^\circ}=-\tfrac12+j\tfrac{\sqrt3}{2}$. Sus potencias:`}
        </P>
        <Eq
          tex={String.raw`a^2=1\angle240^\circ=1\angle{-120^\circ}\qquad a^3=1\qquad a^4=a\qquad 1+a+a^2=0\qquad a^*=a^2`}
        />
        <P>
          {String.raw`Cada fase es la suma de sus tres componentes: $\underline I_a=\underline I_{a0}+\underline I_{a1}+\underline I_{a2}$, y lo mismo para $b$ y $c$. Son 9 incógnitas ($\underline I_{b0},\underline I_{b1},\dots$). Pero como en cada sistema simétrico los fasores sólo difieren en un giro de 120°, se escriben con las componentes de la fase $a$ y el operador $a$. En la directa, $b$ atrasa 120° ($a^2$) y $c$ la adelanta ($a$); en la inversa es al revés; en la homopolar no hay giro:`}
        </P>
        <Eq
          tex={String.raw`\begin{aligned}\underline I_a&=\underline I_{a0}+\underline I_{a1}+\underline I_{a2}\\ \underline I_b&=\underline I_{a0}+a^2\underline I_{a1}+a\,\underline I_{a2}\\ \underline I_c&=\underline I_{a0}+a\,\underline I_{a1}+a^2\underline I_{a2}\end{aligned}`}
          n="1"
        />
        <P>
          {String.raw`El sistema de 9 incógnitas quedó reducido a 3: $\underline I_{a0}$, $\underline I_{a1}$ e $\underline I_{a2}$. Matricialmente:`}
        </P>
        <Eq
          tex={String.raw`\begin{bmatrix}\underline I_a\\ \underline I_b\\ \underline I_c\end{bmatrix}=\underbrace{\begin{bmatrix}1&1&1\\1&a^2&a\\1&a&a^2\end{bmatrix}}_{[A]}\begin{bmatrix}\underline I_{a0}\\ \underline I_{a1}\\ \underline I_{a2}\end{bmatrix}`}
          n="2"
        />
        <P>
          {String.raw`Deducción de la inversa. Para despejar $\underline I_{a0}$ se suman las tres ecuaciones (1). Los coeficientes de $\underline I_{a1}$ e $\underline I_{a2}$ son $1+a^2+a=0$ y $1+a+a^2=0$:`}
        </P>
        <Eq
          tex={String.raw`\underline I_a+\underline I_b+\underline I_c=3\,\underline I_{a0}\quad\Rightarrow\quad \underline I_{a0}=\tfrac13(\underline I_a+\underline I_b+\underline I_c)`}
        />
        <P>
          {String.raw`Para $\underline I_{a1}$ se multiplica la segunda ecuación por $a$ y la tercera por $a^2$, y se suma con la primera. Con $a^3=1$ y $a^4=a$:`}
        </P>
        <Eq
          tex={String.raw`\underline I_a+a\,\underline I_b+a^2\underline I_c=(1+a+a^2)\underline I_{a0}+(1+a^3+a^3)\underline I_{a1}+(1+a^2+a^4)\underline I_{a2}=3\,\underline I_{a1}`}
        />
        <P>
          {String.raw`Para $\underline I_{a2}$ se multiplican por $a^2$ y por $a$ respectivamente (da $\underline I_a+a^2\underline I_b+a\,\underline I_c=3\underline I_{a2}$). Resumiendo:`}
        </P>
        <Eq
          tex={String.raw`\begin{bmatrix}\underline I_{a0}\\ \underline I_{a1}\\ \underline I_{a2}\end{bmatrix}=\frac13\underbrace{\begin{bmatrix}1&1&1\\1&a&a^2\\1&a^2&a\end{bmatrix}}_{[A]^{-1}=\frac13[A]^*}\begin{bmatrix}\underline I_a\\ \underline I_b\\ \underline I_c\end{bmatrix}`}
          n="3"
        />
        <P>
          {String.raw`Propiedades de $[A]$: es simétrica, $[A]^T=[A]$, y $[A]^T[A]^*=3\,[I]$ (matriz diagonal). De ahí que la inversa sea $\tfrac13[A]^*$: hay que conjugar la matriz y dividir por 3. Todo lo dicho vale igual para tensiones.`}
        </P>
        <Callout title="Cuidado con las convenciones">
          <P>
            {String.raw`Para armar las fases (ecuación 2) la secuencia directa lleva $a^2$ en la fase $b$; para extraerla (ecuación 3) se multiplica $\underline I_b$ por $a$. Son operaciones inversas, y si las cruzás intercambiás directa con inversa. Chequeo rápido: una terna equilibrada directa ($1,\;a^2,\;a$) tiene que dar $\underline I_{a1}=1$ y las otras dos componentes nulas.`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Ejemplo numérico: de una terna a sus secuencias y de vuelta">
        <P>
          {String.raw`Sea la terna de corrientes $\underline I_a=10\angle0^\circ$ A, $\underline I_b=6\angle{-90^\circ}$ A, $\underline I_c=4\angle150^\circ$ A. Con la ecuación (3):`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a0}=2{,}554\angle{-31{,}47^\circ}\qquad \underline I_{a1}=6{,}440\angle15{,}00^\circ\qquad \underline I_{a2}=1{,}636\angle{-11{,}76^\circ}\ \text{A}`}
        />
        <P>
          {String.raw`Recomposición de la fase $a$: $\underline I_{a0}+\underline I_{a1}+\underline I_{a2}=(2{,}179+6{,}220+1{,}601)+j(-1{,}333+1{,}667-0{,}333)=10{,}00+j0{,}00$, que es $\underline I_a$. Para la fase $b$ se gira cada componente: $a^2\underline I_{a1}=6{,}440\angle{-105^\circ}$ y $a\,\underline I_{a2}=1{,}636\angle108{,}24^\circ$, y la suma con $\underline I_{a0}$ da $6{,}000\angle{-90{,}00^\circ}$. Los factores de desequilibrio son $I_2/I_1=25{,}4\,\%$ e $I_0/I_1=39{,}7\,\%$.`}
        </P>
        <SequenceDecomposition
          mags={[10, 6, 4]}
          angs={[0, -90, 150]}
          name="I"
        />
        <p className="text-xs text-muted">
          La terna original (arriba a la izquierda), sus tres sistemas
          simétricos, y la recomposición de las fases a y b encadenando los
          vectores de cada secuencia.
        </p>
        <TryIt href="/simulators/componentes-simetricas">
          Descomponer tu propia terna
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Qué componentes puede tener cada terna">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>
              {String.raw`Las tensiones de línea nunca tienen componente homopolar. Por definición forman una terna de suma cero: $\underline U_{ab}+\underline U_{bc}+\underline U_{ca}=0$, y $\underline U_{a0}=\tfrac13(\underline U_{ab}+\underline U_{bc}+\underline U_{ca})=0$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Las corrientes de línea de una carga en triángulo, o en estrella sin neutro, no tienen homopolar, porque $\underline I_a+\underline I_b+\underline I_c=0$ (primera ley de Kirchhoff en el nudo común). En una estrella con neutro, esa suma es la corriente de neutro: $\underline I_n=3\underline I_{a0}$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Una terna equilibrada tiene una sola secuencia (directa o inversa). Una carga monofásica de corriente $I$ da $\underline I_{a0}=\underline I_{a1}=\underline I_{a2}=I/3$.`}
            </P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="5 · Magnitudes de fase y de línea en componentes">
        <P>
          {String.raw`Interesa trabajar con valores de fase para estudiar una sola fase como en un circuito equilibrado, pero los datos muchas veces vienen de línea. Hay que relacionar las componentes de ambos.`}
        </P>
        <P>
          {String.raw`Corrientes en un triángulo. La corriente de línea es $\underline I_a=\underline I_{ab}-\underline I_{ca}$. Aplicado a cada secuencia, con $\underline I_{ca1}=a\,\underline I_{ab1}$ y $\underline I_{ca2}=a^2\underline I_{ab2}$:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a1}=\underline I_{ab1}(1-a)=\sqrt3\angle{-30^\circ}\,\underline I_{ab1}\qquad \underline I_{a2}=\underline I_{ab2}(1-a^2)=\sqrt3\angle{+30^\circ}\,\underline I_{ab2}`}
          n="4"
        />
        <P>
          {String.raw`La homopolar $\underline I_{ab0}$ (corriente circulante dentro del triángulo) no sale a la línea y no se puede obtener de las corrientes de línea.`}
        </P>
        <P>
          {String.raw`Tensiones en una estrella. $\underline U_{ab}=\underline U_{an}-\underline U_{bn}$, que en cada secuencia da:`}
        </P>
        <Eq
          tex={String.raw`\underline U_{ab1}=\underline U_{an1}(1-a^2)=\sqrt3\angle{+30^\circ}\,\underline U_{an1}\qquad \underline U_{ab2}=\underline U_{an2}(1-a)=\sqrt3\angle{-30^\circ}\,\underline U_{an2}`}
          n="5"
        />
        <P>
          {String.raw`Se afectan los módulos por $\sqrt3$ y las fases por 30° en adelanto o atraso, con sentido opuesto en directa y en inversa. Los números salen de $1-a=\sqrt3\angle{-30^\circ}$ y $1-a^2=\sqrt3\angle{30^\circ}$.`}
        </P>
        <Callout title="Para recordar el signo">
          <P>
            {String.raw`En directa, la tensión de línea adelanta 30° a la de fase (y la corriente de línea atrasa 30° a la de fase del triángulo). En inversa es al revés. Es la misma relación que ya conocés de los sistemas equilibrados, sólo que ahora aparece secuencia por secuencia.`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="6 · Potencia en componentes de secuencia">
        <P>
          {String.raw`Para que la transformación sea equivalente, la potencia trifásica tiene que ser la misma en fases y en secuencias: $S_{abc}=S_{012}=S_{3\phi}$. Con $[\underline U]_{abc}=[A][\underline U]_{012}$ e $[\underline I]_{abc}=[A][\underline I]_{012}$:`}
        </P>
        <Eq
          tex={String.raw`S_{3\phi}=[\underline U]_{abc}^T[\underline I]_{abc}^*=\big([A][\underline U]_{012}\big)^T\big([A][\underline I]_{012}\big)^*=[\underline U]_{012}^T\,[A]^T[A]^*\,[\underline I]_{012}^*`}
        />
        <P>{String.raw`Como $[A]^T[A]^*=3[I]$, queda:`}</P>
        <Eq
          tex={String.raw`S_{3\phi}=3\,[\underline U]_{012}^T[\underline I]_{012}^*=3\left(\underline U_{a0}\underline I_{a0}^*+\underline U_{a1}\underline I_{a1}^*+\underline U_{a2}\underline I_{a2}^*\right)`}
          n="6"
        />
        <P>
          {String.raw`La potencia depende sólo de los productos de tensión y corriente de la misma secuencia de una fase, y multiplicada por 3 representa a todo el sistema. No hay términos cruzados entre secuencias. Ejemplo: $\underline U=(100\angle0^\circ,\;90\angle{-115^\circ},\;105\angle125^\circ)$ V e $\underline I=(5\angle{-30^\circ},\;8\angle{-140^\circ},\;3\angle100^\circ)$ A dan $S=1371{,}04+j687{,}41$ VA, tanto sumando $\sum\underline U_k\underline I_k^*$ en las tres fases como con la ecuación (6).`}
        </P>
      </NoteSection>

      <NoteSection title="7 · Errores típicos de examen">
        <Callout title="Antes de entregar">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>
                {String.raw`Sin neutro (o en triángulo) $\underline I_{a0}=0$ siempre. Si te dio distinto de cero, hay un error de cuentas.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`La matriz inversa lleva el factor $\tfrac13$ y las componentes son de la fase $a$; las otras fases se reconstruyen con la ecuación (1).`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`Para pasar de línea a fase en directa usá $\sqrt3\angle30^\circ$ y en inversa $\sqrt3\angle{-30^\circ}$ (tensiones en estrella); para corrientes en triángulo es al revés.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`Declará siempre la secuencia de fases del generador: intercambiar dos terminales intercambia $\underline I_{a1}$ con $\underline I_{a2}$.`}
              </P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/notes/redes-de-secuencia">
          Siguiente: impedancias y redes de secuencia
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
