import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { FaultNetworkDiagram } from "@/components/diagrams/SequenceNetworks";
import { Rich } from "@/components/Tex";

export const metadata: Metadata = {
  title: "Fallas asimétricas",
  description:
    "Cortocircuito monofásico a tierra, bifásico aislado y a tierra, y pérdida de una fase por componentes simétricas: conexión de las redes de secuencia, corrientes y tensiones.",
};

export default function Page() {
  return (
    <NotePage
      title="Fallas asimétricas"
      intro="Para cada tipo de falla se plantean las condiciones en el punto de falla, se pasan a componentes simétricas y resulta una forma fija de conectar las tres redes de secuencia. Con eso se obtiene la corriente de falla sin resolver nada en fases."
    >
      <NoteSection title="1 · Cómo se plantea una falla">
        <P>
          {String.raw`Antes de la falla el sistema es equilibrado, así que desde el punto de falla se ve como un generador equivalente de Thevenin: una fem de secuencia directa $\underline E_a$ (la tensión de fase prefalla) en serie con las impedancias de secuencia $\underline Z_1$, $\underline Z_2$ y $\underline Z_0$ de toda la red vista desde ese punto. En el punto de falla valen las ecuaciones del generador del apunte anterior:`}
        </P>
        <Eq
          tex={String.raw`\underline U_{a1}=\underline E_a-\underline I_{a1}\underline Z_1\qquad \underline U_{a2}=-\underline I_{a2}\underline Z_2\qquad \underline U_{a0}=-\underline I_{a0}(\underline Z_{0}+3\underline Z_n)`}
          n="1"
        />
        <P>
          {String.raw`Cada tipo de falla impone tres condiciones sobre las corrientes y tensiones de fase. Se las traduce a secuencias con la transformación de Fortescue y se combinan con (1). Se supone la falla en la fase $a$ (monofásica) o entre $b$ y $c$ (bifásicas), de modo que la fase $a$ es la de referencia.`}
        </P>
        <Callout title="Qué es Z0 y dónde está Zn">
          <P>
            {String.raw`$\underline Z_0$ es la impedancia homopolar de la red vista desde la falla, sin contar la impedancia de puesta a tierra del neutro. Esa impedancia $\underline Z_n$ entra recién al armar la red homopolar, como $3\underline Z_n$ en serie. Si hay un triángulo entre el neutro aterrado y la falla, ese neutro no se ve desde la falla (ver el ejemplo de la sección 6).`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="2 · Monofásica a tierra">
        <P>
          {String.raw`Condiciones: $\underline U_a=0$, $\underline I_a=\underline I_f$, $\underline I_b=\underline I_c=0$. Pasando las corrientes a secuencias:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a0}=\underline I_{a1}=\underline I_{a2}=\tfrac13\underline I_f\qquad\Rightarrow\qquad \underline I_a=\underline I_f=3\underline I_{a0}`}
        />
        <P>
          {String.raw`Las tres corrientes de secuencia son iguales. Además $\underline U_a=\underline U_{a0}+\underline U_{a1}+\underline U_{a2}=0$: sumando las ecuaciones (1) con esa condición,`}
        </P>
        <Eq
          tex={String.raw`\underline E_a=\underline I_{a1}\underline Z_1+\underline I_{a1}\underline Z_2+\underline I_{a1}(\underline Z_0+3\underline Z_n)\ \Rightarrow\ \underline I_{a1}=\frac{\underline E_a}{\underline Z_1+\underline Z_2+\underline Z_0+3\underline Z_n}`}
        />
        <P>
          {String.raw`Que las tres corrientes sean iguales significa que las tres redes se conectan en serie. Si además hay una impedancia de falla $\underline Z_f$ entre la fase y tierra, entonces $\underline U_a=\underline I_f\underline Z_f=3\underline I_{a0}\underline Z_f$ y en la red serie aparece $3\underline Z_f$:`}
        </P>
        <Eq
          tex={String.raw`\underline I_f=\frac{3\,\underline E_a}{\underline Z_1+\underline Z_2+\underline Z_0+3\underline Z_n+3\underline Z_f}`}
          n="2"
        />
        <FaultNetworkDiagram type="slg" />
        <Callout title="Ojo con el factor 3 de Zf">
          <P>
            {String.raw`Algunos apuntes escriben la corriente de falla con un $\underline Z_f$ sumado sin factor, porque ya lo definen como la impedancia que ve la red de secuencia. Si $\underline Z_f$ es la impedancia física entre la fase y tierra, entra multiplicada por 3 igual que $\underline Z_n$: la corriente $\underline I_f$ la atraviesa una vez, pero la red homopolar monofásica la ve con $\underline I_{a0}=\underline I_f/3$.`}
          </P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Bifásica aislada de tierra">
        <P>
          {String.raw`Condiciones: $\underline I_a=0$, $\underline I_b=-\underline I_c=\underline I_f$, $\underline U_b-\underline U_c=\underline I_f\underline Z_f$. Las corrientes dan:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a0}=\tfrac13(\underline I_b-\underline I_b)=0\qquad \underline I_{a1}=\tfrac13(a-a^2)\underline I_b\qquad \underline I_{a2}=\tfrac13(a^2-a)\underline I_b\quad\Rightarrow\quad \underline I_{a1}=-\underline I_{a2}`}
        />
        <P>
          {String.raw`No hay corriente homopolar, y por lo tanto no interviene la red homopolar. Para las tensiones, $\underline U_b-\underline U_c=(a^2-a)(\underline U_{a1}-\underline U_{a2})$ y $\underline I_f=\underline I_b=(a^2-a)\underline I_{a1}$, así que:`}
        </P>
        <Eq
          tex={String.raw`\underline U_{a1}-\underline U_{a2}=\underline I_{a1}\underline Z_f\ \Rightarrow\ \underline I_{a1}=\frac{\underline E_a}{\underline Z_1+\underline Z_2+\underline Z_f}\qquad \underline I_f=\underline I_{a1}(a^2-a)\ \Rightarrow\ |\underline I_f|=\sqrt3\,|\underline I_{a1}|=\frac{\sqrt3\,E_a}{|\underline Z_1+\underline Z_2+\underline Z_f|}`}
          n="3"
        />
        <P>
          {String.raw`Las redes directa e inversa quedan en serie (con $\underline Z_f$), sin la homopolar. Como $a^2-a=-j\sqrt3$, la corriente de falla en módulo es $\sqrt3\,|\underline I_{a1}|$.`}
        </P>
        <FaultNetworkDiagram type="ll" />
      </NoteSection>

      <NoteSection title="4 · Bifásica con contacto a tierra">
        <P>
          {String.raw`Condiciones: $\underline I_a=0$, $\underline I_b+\underline I_c=\underline I_f$ (la corriente que vuelve por tierra) y $\underline U_b=\underline U_c=\underline I_f\underline Z_f$. De las corrientes, $\underline I_{a0}=\tfrac13(\underline I_b+\underline I_c)=\tfrac13\underline I_f$, o sea $\underline I_f=3\underline I_{a0}$. De las tensiones, $\underline U_b=\underline U_c$ da:`}
        </P>
        <Eq
          tex={String.raw`\underline U_{a0}+a^2\underline U_{a1}+a\,\underline U_{a2}=\underline U_{a0}+a\,\underline U_{a1}+a^2\underline U_{a2}\ \Rightarrow\ \underline U_{a1}(a^2-a)=\underline U_{a2}(a^2-a)\ \Rightarrow\ \underline U_{a1}=\underline U_{a2}`}
        />
        <P>
          {String.raw`Entonces $\underline U_b=\underline U_{a0}+(a^2+a)\underline U_{a1}=\underline U_{a0}-\underline U_{a1}=3\underline I_{a0}\underline Z_f$, es decir $\underline U_{a1}=\underline U_{a0}-3\underline I_{a0}\underline Z_f=-\underline I_{a0}(\underline Z_0+3\underline Z_n+3\underline Z_f)$. Esto dice que las redes inversa y homopolar (con $3\underline Z_f$) están en paralelo, y la directa en serie con ese paralelo:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a1}=\frac{\underline E_a}{\underline Z_1+\dfrac{\underline Z_2\,\underline Z_{0f}}{\underline Z_2+\underline Z_{0f}}}\quad \underline I_{a2}=-\underline I_{a1}\frac{\underline Z_{0f}}{\underline Z_2+\underline Z_{0f}}\quad \underline I_{a0}=-\underline I_{a1}\frac{\underline Z_2}{\underline Z_2+\underline Z_{0f}}\quad \underline Z_{0f}=\underline Z_0+3\underline Z_n+3\underline Z_f`}
          n="4"
        />
        <P>
          {String.raw`La corriente a tierra es $\underline I_f=3\underline I_{a0}$. Las corrientes de las dos fases falladas, $\underline I_b$ e $\underline I_c$, suelen ser mayores que la de tierra.`}
        </P>
        <FaultNetworkDiagram type="llg" />
      </NoteSection>

      <NoteSection title="5 · Pérdida de una fase">
        <P>
          {String.raw`Se abre la fase $a$ de la alimentación: $\underline I_a=0$ y por el neutro aislado $\underline I_b=-\underline I_c$. Las condiciones sobre las corrientes son las mismas que en la bifásica aislada, entonces $\underline I_{a0}=0$ e $\underline I_{a1}=-\underline I_{a2}$. Las dos fases que quedan quedan conectadas en serie a través de la carga:`}
        </P>
        <Eq
          tex={String.raw`\underline I_{a1}=\frac{\underline E_a}{\underline Z_1+\underline Z_2}=-\underline I_{a2}\qquad \underline I_b=a^2\underline I_{a1}+a\,\underline I_{a2}=(a^2-a)\underline I_{a1}\ \Rightarrow\ |\underline I_b|=\sqrt3\,|\underline I_{a1}|`}
          n="5"
        />
        <P>
          {String.raw`Acá $\underline E_a$ es la tensión de fase del generador y $\underline Z_1$, $\underline Z_2$ las impedancias de secuencia de la carga (y de lo que haya en serie). Chequeo con una carga equilibrada $\underline Z$: $\underline Z_1=\underline Z_2=\underline Z$ y $|\underline I_b|=\sqrt3E/(2|\underline Z|)$, que es la tensión de línea $\sqrt3E$ sobre dos impedancias en serie. Con $E=220$ V y $Z=10$ Ω, $|\underline I_{a1}|=11$ A y las fases sanas llevan $19{,}05$ A en lugar de $22$ A.`}
        </P>
        <FaultNetworkDiagram type="open" />
      </NoteSection>

      <NoteSection title="6 · Cómo leer una red con varios elementos">
        <P>
          {String.raw`En una red real hay generadores, transformadores y líneas. Para cada secuencia se calcula la impedancia equivalente de Thevenin vista desde la falla:`}
        </P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>
              {String.raw`Directa e inversa: se suman en serie las de cada elemento ($\underline Z_1=\underline Z_{g1}+\underline Z_T+\underline Z_{l1}$; con generador, transformador y línea en cascada); en elementos estáticos $\underline Z_1=\underline Z_2$.`}
            </P>
          </li>
          <li>
            <P>
              {String.raw`Homopolar: se arma desde la falla hacia atrás siguiendo por dónde puede circular $\underline I_0$ (los circuitos de la Fig. 7 de transformadores). Un triángulo corta el camino, un neutro aterrado lo habilita con $3\underline Z_n$.`}
            </P>
          </li>
        </ul>
        <P>
          {String.raw`Ejemplo (valores inventados para el cálculo): un generador con $\underline Z_{g1}=\underline Z_{g2}=j2$ Ω, neutro aterrado por $\underline Z_n=j2$ Ω, alimenta a través de un transformador Δ–Yg ($\underline Z_T=j1{,}5$ Ω, el triángulo del lado del generador) una línea de $\underline Z_{l1}=\underline Z_{l2}=j3$ Ω y $\underline Z_{l0}=j9$ Ω. Falla en el extremo de la línea, $E=7{,}62$ kV de fase.`}
        </P>
        <Eq
          tex={String.raw`\underline Z_1=\underline Z_2=j2+j1{,}5+j3=j6{,}5\ \Omega\qquad \underline Z_0=j1{,}5+j9=j10{,}5\ \Omega`}
        />
        <P>
          {String.raw`El triángulo del transformador aísla el generador de la secuencia cero: ni $\underline Z_{g0}$ ni $\underline Z_n$ aparecen en $\underline Z_0$ (la corriente homopolar de la línea se cierra dentro del triángulo). Resultados: monofásica a tierra $|\underline I_f|=3E/(6{,}5+6{,}5+10{,}5)=972{,}8$ A; bifásica aislada $|\underline I_f|=\sqrt3E/13=1015{,}2$ A; bifásica a tierra, corriente de tierra $831{,}3$ A y fases falladas $1097{,}0$ A; trifásica de referencia $E/6{,}5=1172{,}3$ A.`}
        </P>
      </NoteSection>

      <NoteSection title="7 · Un ejemplo con las cuatro fallas y comparación">
        <P>
          {String.raw`Red con $E=7{,}62$ kV (línea de 13,2 kV), $\underline Z_1=\underline Z_2=j4$ Ω, $\underline Z_0=j10$ Ω, $\underline Z_n=0$ y $\underline Z_f=0$:`}
        </P>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th>
                  <Rich text="Falla" />
                </th>
                <th>
                  <Rich text="$I_{a1}$ (A)" />
                </th>
                <th>
                  <Rich text="Corriente de falla" />
                </th>
                <th>
                  <Rich text="Tensiones en la falla" />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Monofásica a tierra</td>
                <td>
                  <Rich text="$423{,}3$" />
                </td>
                <td>
                  <Rich text="$I_a=3I_{a0}=1270$ A" />
                </td>
                <td>
                  <Rich text="$U_a=0$; $U_b=U_c=9158$ V ($1{,}20\,E$)" />
                </td>
              </tr>
              <tr>
                <td>Bifásica aislada</td>
                <td>
                  <Rich text="$952{,}5$" />
                </td>
                <td>
                  <Rich text="$I_b=\sqrt3\,I_{a1}=1649{,}8$ A" />
                </td>
                <td>
                  <Rich text="$U_a=7620$ V; $U_b=U_c=-E/2$" />
                </td>
              </tr>
              <tr>
                <td>Bifásica a tierra</td>
                <td>
                  <Rich text="$1111{,}3$" />
                </td>
                <td>
                  <Rich text="$3I_{a0}=952{,}5$ A a tierra; $|I_b|=|I_c|=1717{,}1$ A" />
                </td>
                <td>
                  <Rich text="$U_b=U_c=0$; $U_a=9525$ V ($1{,}25\,E$)" />
                </td>
              </tr>
              <tr>
                <td>Pérdida de fase</td>
                <td>
                  <Rich text="$952{,}5$" />
                </td>
                <td>
                  <Rich text="$|I_b|=|I_c|=1649{,}8$ A" />
                </td>
                <td>
                  <Rich text="sobre las fases sanas de la carga" />
                </td>
              </tr>
              <tr>
                <td>Trifásica (referencia)</td>
                <td>
                  <Rich text="$1905{,}0$" />
                </td>
                <td>
                  <Rich text="$E/Z_1=1905$ A" />
                </td>
                <td>
                  <Rich text="0 en las tres" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <P>
          {String.raw`Con $\underline Z_0>\underline Z_1$ la trifásica es la más severa; si la red es muy rígida a tierra ($\underline Z_0<\underline Z_1$, por ejemplo con un transformador Yg–Δ cerca de la falla), la monofásica supera a la trifásica. Con $\underline Z_n=j2$ Ω, la homopolar efectiva sube a $j10+j6=j16$ Ω y la monofásica baja a $952{,}5$ A. Las tensiones de las fases sanas en las fallas a tierra crecen por encima de la tensión de fase, lo que determina el nivel de aislación.`}
        </P>
        <Callout title="Para el examen">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>
                {String.raw`Memorizá la forma de conectar: monofásica, tres redes en serie; bifásica aislada, directa e inversa en serie; bifásica a tierra, directa en serie con (inversa en paralelo con homopolar); pérdida de fase, directa e inversa en serie.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`La impedancia de neutro importa sólo en la red homopolar, y multiplicada por 3. La impedancia de falla entre fase y tierra también va ×3 en la red homopolar.`}
              </P>
            </li>
            <li>
              <P>
                {String.raw`Pasá siempre del resultado de secuencia a fases con $\underline I_a=\underline I_{a0}+\underline I_{a1}+\underline I_{a2}$, $\underline I_b=\underline I_{a0}+a^2\underline I_{a1}+a\,\underline I_{a2}$, etc. En la bifásica aislada el módulo es $\sqrt3\,I_{a1}$.`}
              </P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/fallas-asimetricas">
          Calcular las fallas con tus impedancias
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
