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
  GeneratorSequenceNetworks,
  StarLoadDiagram,
} from "@/components/diagrams/SequenceNetworks";
import { TransformerZeroSequence } from "@/components/diagrams/SequenceTransformers";

export const metadata: Metadata = {
  title: "Impedancias y redes de secuencia",
  description:
    "Carga desequilibrada con y sin neutro por componentes simétricas, impedancias de secuencia de generadores, líneas, motores y transformadores, y por qué aparece 3Zn en la red homopolar.",
};

export default function Page() {
  return (
    <NotePage
      title="Impedancias y redes de secuencia"
      intro="Cómo se resuelve un circuito trifásico desequilibrado con componentes simétricas: la carga en estrella con y sin neutro, y las impedancias de secuencia de cada elemento de una red (generador, línea, motor, transformador)."
    >
      <NoteSection title="1 · Carga desequilibrada con neutro físico">
        <P>
          {String.raw`Un generador (que puede ser asimétrico, con tensiones $\underline E_a,\underline E_b,\underline E_c$) alimenta una carga en estrella de impedancias distintas $\underline Z_a,\underline Z_b,\underline Z_c$, con un neutro de impedancia $\underline Z_n$ entre los dos centros de estrella $o$ y $o'$.`}
        </P>
        <StarLoadDiagram neutral />
        <P>
          {String.raw`Las ecuaciones de las tres mallas son $\underline E_k=\underline I_k\underline Z_k+\underline U_{o'o}$ ($k=a,b,c$), y en el neutro $\underline I_a+\underline I_b+\underline I_c+\underline I_n=0$ con $\underline I_n$ saliendo del punto $o'$. Entonces:`}
        </P>
        <Eq
          tex={String.raw`\underline I_a+\underline I_b+\underline I_c=3\underline I_{a0}\qquad -\underline I_n=3\underline I_{a0}=\frac{\underline U_{o'o}}{\underline Z_n}\quad\Rightarrow\quad \underline U_{o'o}=3\,\underline I_{a0}\,\underline Z_n`}
          n="1"
        />
        <P>
          {String.raw`La tensión $\underline U_{o'o}$ es común a las tres fases: sus tres componentes de fase son iguales, así que es puramente homopolar. Al pasar las tres ecuaciones de malla a componentes de secuencia (sumándolas, o multiplicando la segunda y la tercera por $a$, $a^2$ o por $a^2$, $a$ y sumando) queda:`}
        </P>
        <Eq
          tex={String.raw`\underline E_{a0}=\underline U_{a0}+3\underline I_{a0}\underline Z_n\qquad \underline E_{a1}=\underline U_{a1}\qquad \underline E_{a2}=\underline U_{a2}`}
          n="2"
        />
        <P>
          {String.raw`donde $\underline U_{ak}$ son las componentes de las tensiones sobre la carga, $\underline U_k=\underline I_k\underline Z_k$. Desarrollando $\underline U_{a0}=\tfrac13(\underline I_a\underline Z_a+\underline I_b\underline Z_b+\underline I_c\underline Z_c)$ con $\underline I_a,\underline I_b,\underline I_c$ en función de sus componentes (ecuación 1 del apunte de Fortescue) y usando $a^3=1$:`}
        </P>
        <Eq
          tex={String.raw`\underline U_{a0}=\underline I_{a0}\underline Z_{a0}+\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1}`}
        />
        <P>
          y con las dos restantes, definiendo las impedancias de secuencia de la
          carga:
        </P>
        <Eq
          tex={String.raw`\underline Z_{a0}=\tfrac13(\underline Z_a+\underline Z_b+\underline Z_c)\quad \underline Z_{a1}=\tfrac13(\underline Z_a+a\underline Z_b+a^2\underline Z_c)\quad \underline Z_{a2}=\tfrac13(\underline Z_a+a^2\underline Z_b+a\underline Z_c)`}
          n="3"
        />
        <Eq
          tex={String.raw`\begin{aligned}\underline E_{a0}&=\underline I_{a0}(\underline Z_{a0}+3\underline Z_n)+\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1}\\ \underline E_{a1}&=\underline I_{a0}\underline Z_{a1}+\underline I_{a1}\underline Z_{a0}+\underline I_{a2}\underline Z_{a2}\\ \underline E_{a2}&=\underline I_{a0}\underline Z_{a2}+\underline I_{a1}\underline Z_{a1}+\underline I_{a2}\underline Z_{a0}\end{aligned}`}
          n="4"
        />
        <P>
          {String.raw`Son 3 ecuaciones con 3 incógnitas $\underline I_{a0},\underline I_{a1},\underline I_{a2}$. Con ellas se arman las corrientes de línea (ecuación 1 de Fortescue), $\underline I_n=3\underline I_{a0}$ y $\underline U_{o'o}=3\underline I_{a0}\underline Z_n$. Fijate que $\underline Z_{a1}$ y $\underline Z_{a2}$ acoplan las secuencias entre sí: es el precio del desequilibrio de la carga. Si hay una impedancia de línea $\underline Z_L$ igual en las tres fases se suma a cada $\underline Z_k$, y el único término que cambia es $\underline Z_{a0}\to\underline Z_{a0}+\underline Z_L$ (porque $1+a+a^2=0$ borra su efecto en los términos cruzados).`}
        </P>
      </NoteSection>

      <NoteSection title="2 · Sin neutro (trifilar) y carga equilibrada">
        <StarLoadDiagram neutral={false} />
        <P>
          {String.raw`Sin conductor de neutro, $\underline I_n=0$, así que $\underline I_{a0}=0$ y $\underline U_{a0}=\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1}$. De las ecuaciones de malla sale $\underline E_{a0}=\underline U_{a0}+\underline U_{o'o}$ y, para las otras secuencias, $\underline E_{a1}=\underline U_{a1}$ y $\underline E_{a2}=\underline U_{a2}$:`}
        </P>
        <Eq
          tex={String.raw`\begin{aligned}\underline E_{a1}&=\underline I_{a1}\underline Z_{a0}+\underline I_{a2}\underline Z_{a2}\\ \underline E_{a2}&=\underline I_{a1}\underline Z_{a1}+\underline I_{a2}\underline Z_{a0}\\ \underline U_{o'o}&=\underline E_{a0}-\underline I_{a1}\underline Z_{a2}-\underline I_{a2}\underline Z_{a1}\end{aligned}`}
          n="5"
        />
        <P>
          {String.raw`Con un generador equilibrado, $\underline E_{a0}=\underline E_{a2}=0$ y $\underline E_{a1}=\underline E$. Es el caso del laboratorio de este curso (ver la página del TP).`}
        </P>
        <P>
          {String.raw`Carga equilibrada. Con $\underline Z_a=\underline Z_b=\underline Z_c=\underline Z$ las impedancias cruzadas se anulan: $\underline Z_{a0}=\underline Z$, $\underline Z_{a1}=\tfrac13\underline Z(1+a+a^2)=0$ y $\underline Z_{a2}=0$. Las ecuaciones (4) quedan desacopladas, $\underline E_{ak}=\underline I_{ak}\underline Z$ (con $3\underline Z_n$ sumado en la homopolar): cada secuencia circula por una red monofásica independiente. Ésa es la idea de las redes de secuencia.`}
        </P>
      </NoteSection>

      <NoteSection title="3 · Ejemplo numérico: carga desequilibrada con neutro">
        <P>
          {String.raw`Generador equilibrado de secuencia directa con $\underline E_a=100\angle0^\circ$ V. Carga en estrella con $\underline Z_a=10-j5$ Ω, $\underline Z_b=8+j5$ Ω, $\underline Z_c=12$ Ω; cada línea tiene $\underline Z_L=2$ Ω y el neutro $\underline Z_n=2$ Ω. Con las ecuaciones (3):`}
        </P>
        <Eq
          tex={String.raw`\underline Z_{a0}=10\ \Omega\qquad \underline Z_{a1}=3{,}929\angle{-111{,}55^\circ}\ \Omega\qquad \underline Z_{a2}=1{,}973\angle{-42{,}99^\circ}\ \Omega`}
        />
        <P>
          {String.raw`Con $\underline Z_L$ la diagonal pasa a $10+2=12$ Ω, y en la homopolar $12+3\cdot2=18$ Ω. Resolviendo el sistema (4) con $\underline E_{a0}=\underline E_{a2}=0$, $\underline E_{a1}=100$ V:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a0}=1{,}330\angle133{,}85^\circ\quad \underline I_{a1}=7{,}585\angle{-2{,}26^\circ}\quad \underline I_{a2}=2{,}287\angle63{,}90^\circ\ \text{A}`}
        />
        <P>Las corrientes de línea y la de neutro resultan:</P>
        <Eq
          tex={String.raw`\underline I_a=8{,}130\angle19{,}50^\circ\quad \underline I_b=9{,}169\angle{-142{,}28^\circ}\quad \underline I_c=6{,}591\angle118{,}81^\circ\quad \underline I_n=3\underline I_{a0}=3{,}991\angle133{,}85^\circ\ \text{A}`}
        />
        <P>
          {String.raw`y $\underline U_{o'o}=3\underline I_{a0}\underline Z_n=7{,}98\angle133{,}85^\circ$ V. Se verificó que resolver directamente en el dominio de las fases (Millman, nudo $o'$ con las tres ramas y el neutro) da exactamente las mismas corrientes. El método de secuencias no cambia el resultado: cambia el camino.`}
        </P>
        <TryIt href="/simulators/componentes-simetricas">
          Probar este ejemplo (pestaña Carga desequilibrada)
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Redes de secuencia de un generador">
        <P>
          {String.raw`En general, la impedancia de una parte de una red equilibrada a la corriente de una secuencia es distinta a la de otra secuencia. La impedancia que presenta un circuito cuando lo recorre sólo la corriente de la secuencia $x$ es la impedancia de secuencia $x$. El circuito equivalente monofásico formado por esas impedancias, y por las fem de esa misma secuencia, es la red de secuencia.`}
        </P>
        <P>
          {String.raw`Sea un generador en vacío con el neutro a tierra por $\underline Z_n$. Se diseña para dar tensiones simétricas, así que su fem es sólo de secuencia directa: $\underline E_{a1}=\underline E_a$. Las redes inversa y homopolar no tienen fuente, sólo impedancia. La referencia para $\underline U_{a1}$ y $\underline U_{a2}$ es el neutro (que queda a potencial de tierra porque por $\underline Z_n$ no circula corriente de esas secuencias); para $\underline U_{a0}$ es la tierra.`}
        </P>
        <GeneratorSequenceNetworks />
        <Eq
          tex={String.raw`\underline U_{a1}=\underline E_a-\underline I_{a1}\underline Z_1\qquad \underline U_{a2}=-\underline I_{a2}\underline Z_2\qquad \underline U_{a0}=-\underline I_{a0}\underline Z_0\ \ \text{con}\ \ \underline Z_0=\underline Z_{g0}+3\underline Z_n`}
          n="6"
        />
        <P>
          {String.raw`Estas ecuaciones valen para cualquier generador con corrientes desequilibradas y son el punto de partida de todas las fallas.`}
        </P>
        <Callout title="¿Por qué 3Zn en la red homopolar?">
          <P>
            {String.raw`Por el neutro vuelven las tres corrientes homopolares juntas: $\underline I_n=3\underline I_{a0}$. La caída de tensión en $\underline Z_n$ es $3\underline I_{a0}\underline Z_n$. Como la red homopolar monofásica lleva una sola corriente, $\underline I_{a0}$, esa caída equivale a la de una impedancia $3\underline Z_n$ atravesada por $\underline I_{a0}$. En directa e inversa no hay corriente por el neutro y $\underline Z_n$ no aparece.`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="5 · Impedancias de secuencia de líneas, motores y transformadores">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>
              {String.raw`Líneas y elementos estáticos. La oposición a las corrientes directa e inversa no depende del orden de las fases, así que $\underline Z_1=\underline Z_2$. La homopolar es distinta: la suma de las tres corrientes no es cero y vuelve por los hilos de guardia y por tierra (o sólo por tierra), con otra geometría de campo y otra impedancia. En una línea aérea $\underline Z_0$ resulta varias veces $\underline Z_1$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Motores asincrónicos. El sentido del campo rotante depende de la secuencia de las corrientes. Con secuencia directa el campo gira con el rotor; con secuencia inversa gira en sentido contrario al rotor (deslizamiento cercano a 2), y por fenómenos propios de la máquina absorbe una corriente mayor, próxima al doble. Entonces $\underline Z_1>\underline Z_2$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Transformadores. Se desprecia la rama de magnetización (pérdidas en el núcleo cercanas al 1 %) y las resistencias frente a las reactancias: el modelo es sólo la reactancia de dispersión. Al ser una máquina estática no cambia con la secuencia: $\underline Z_1=\underline Z_2$. La secuencia cero depende de cómo están conectados los arrollamientos y sus neutros, porque eso habilita o no el paso de $\underline I_0$: al despreciar la rama paralela tiene que haber balance exacto de fmm entre primario y secundario.`}
            </P>
          </li>
        </ul>
        <TransformerZeroSequence />
        <P>
          {String.raw`Un neutro aterrado a través de $\underline Z_n$ aparece en el camino de la corriente homopolar como $3\underline Z_n$ en serie con $\underline Z_0$ del lado correspondiente. Un lado en triángulo nunca conecta la red homopolar hacia afuera: la corriente circula dentro del triángulo y queda confinada.`}
        </P>
      </NoteSection>

      <NoteSection title="6 · Errores típicos de examen">
        <Callout title="Para no perder puntos">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>
                {String.raw`$\underline Z_{a1}$ y $\underline Z_{a2}$ de una carga son términos de acople, no las impedancias directa e inversa de un elemento. Para una carga equilibrada valen cero.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`Sin neutro físico no hay red homopolar: $\underline I_{a0}=0$ y $\underline U_{o'o}=\underline E_{a0}-\underline U_{a0}$. Con generador equilibrado, $\underline U_{o'o}=-(\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1})$.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`$3\underline Z_n$ sólo en la homopolar. Y recordá que si hay un triángulo entre el generador y la falla, el neutro del generador ya no se ve desde la falla.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`Motor: $\underline Z_1>\underline Z_2$ (por eso un desequilibrio de tensiones produce corrientes de inversa relativamente grandes). Líneas y transformadores: $\underline Z_1=\underline Z_2$.`}
              </P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/notes/fallas-asimetricas">
          Siguiente: fallas asimétricas
        </TryIt>
        <TryIt href="/labs/componentes-simetricas">
          TP de laboratorio: componentes simétricas
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
