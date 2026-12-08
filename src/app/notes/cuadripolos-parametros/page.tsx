import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { TwoPortBlackBox } from "@/components/diagrams/TwoPortBlackBox";
import { TwoPortT } from "@/components/diagrams/TwoPortCircuits";

export const metadata: Metadata = {
  title: "Cuadripolos: parámetros",
  description:
    "Cuadripolos como caja negra con dos puertos: reciprocidad, parámetros z, y, h, g y ABCD, tabla de conversión y ejemplos con números.",
};

export default function Page() {
  return (
    <NotePage
      title="Cuadripolos: parámetros"
      intro="Cómo describir un circuito con dos pares de terminales solo por lo que pasa en sus bornes: qué es la reciprocidad, los seis juegos de parámetros y cómo pasar de uno a otro."
    >
      <NoteSection title="1 · La caja negra con dos puertos">
        <P>{String.raw`Un bipolo se reemplaza por su equivalente Thévenin. Cuando interesan dos pares de terminales, la caja negra es un cuadripolo y cada par es un puerto: uno de entrada (1) y uno de salida (2). Lo que importa es cómo transmite señales del puerto 1 al 2, no cómo está armado por dentro.`}</P>
        <TwoPortBlackBox caption="Polaridades convencionales: las dos corrientes entran al cuadripolo por el terminal de arriba." />
        <P>{String.raw`Las cuatro variables son $V_1, I_1, V_2, I_2$. Se toman las dos corrientes entrando porque el cuadripolo se supone conectado a otras cosas por ambos lados y así las ecuaciones tienen la misma forma en los dos puertos. Se supone además que entrada y salida no están conectadas externamente (la corriente que entra por un terminal del puerto sale por el otro).`}</P>
        <Callout title="Qué puede haber adentro">
          <P>{String.raw`Sin fuentes independientes (ni condiciones iniciales). Sí puede haber fuentes dependientes: el cuadripolo puede ser pasivo o activo. Con una fuente independiente adentro, las relaciones entre las cuatro variables dejarían de ser lineales homogéneas y no habría parámetros.`}</P>
        </Callout>
        <P>{String.raw`Escribiendo las ecuaciones de malla con la malla 1 conteniendo a $V_1$ y la malla 2 a $V_2$ (se puede, salvo casos degenerados), las cuatro variables quedan ligadas por dos ecuaciones lineales. Los coeficientes se llaman parámetros del cuadripolo: hay varias formas de elegirlos, según qué dos variables se toman como datos y cuáles como resultado.`}</P>
      </NoteSection>

      <NoteSection title="2 · Reciprocidad">
        <P>{String.raw`Conectemos una fuente $V_1$ a la entrada y dejemos la salida cerrada. Las ecuaciones de malla son $Z_{11}I_1+Z_{12}I_2+\dots=V_1$ en la malla 1 y $0$ a la derecha en las demás. Por Cramer, con $\Delta$ el determinante de la matriz de impedancias de malla y $\Delta_{ij}$ sus cofactores:`}</P>
        <Eq
          tex="I_1=\frac{\Delta_{11}}{\Delta}V_1\quad\Rightarrow\quad Z_{in}=\frac{V_1}{I_1}=\frac{\Delta}{\Delta_{11}}\qquad I_2=\frac{\Delta_{12}}{\Delta}V_1\quad\Rightarrow\quad\frac{I_2}{V_1}=\frac{\Delta_{12}}{\Delta}"
          n="1"
        />
        <P>{String.raw`Ahora pasamos la fuente al puerto 2 (la salida pasa a ser entrada) y medimos $I_1$: $I_1/V_2=\Delta_{21}/\Delta$. Si no hay fuentes dependientes, $Z_{ij}=Z_{ji}$ (la impedancia común a las mallas $i$ y $j$ no depende del orden), la matriz de mallas es simétrica y entonces $\Delta_{12}=\Delta_{21}$. Las dos admitancias de transferencia son iguales:`}</P>
        <Eq
          tex="\left.\frac{I_2}{V_1}\right|_{\text{fuente en 1}}=\left.\frac{I_1}{V_2}\right|_{\text{fuente en 2}}"
          n="2"
        />
        <P>{String.raw`Esa es la reciprocidad: la relación respuesta/excitación no cambia si se intercambian el lugar de la excitación y el de la respuesta. Se rompe cuando hay fuentes dependientes (la matriz de mallas deja de ser simétrica: un transistor, un amplificador, un girador) o elementos no recíprocos como ciertos materiales con campo magnético.`}</P>
      </NoteSection>

      <NoteSection title="3 · Admitancias de cortocircuito y impedancias de vacío">
        <P>{String.raw`Quedándonos solo con las corrientes de los puertos, la solución de las mallas da una relación lineal con las tensiones:`}</P>
        <Eq
          tex="\begin{bmatrix}I_1\\I_2\end{bmatrix}=\begin{bmatrix}y_{11}&y_{12}\\y_{21}&y_{22}\end{bmatrix}\begin{bmatrix}V_1\\V_2\end{bmatrix}\qquad y_{11}=\left.\frac{I_1}{V_1}\right|_{V_2=0}\;\;y_{12}=\left.\frac{I_1}{V_2}\right|_{V_1=0}"
          n="3"
        />
        <P>{String.raw`Son admitancias por sus dimensiones y de cortocircuito porque cada una se mide cerrando en cortocircuito el otro puerto ($V=0$). Eso da además un método de cálculo y de medición.`}</P>
        <P>{String.raw`Invirtiendo la relación se despejan las tensiones: son las impedancias de vacío $z$, y cada una se mide dejando el otro puerto abierto ($I=0$):`}</P>
        <Eq
          tex="\begin{bmatrix}V_1\\V_2\end{bmatrix}=\begin{bmatrix}z_{11}&z_{12}\\z_{21}&z_{22}\end{bmatrix}\begin{bmatrix}I_1\\I_2\end{bmatrix}\qquad z_{11}=\left.\frac{V_1}{I_1}\right|_{I_2=0}\;\;z_{21}=\left.\frac{V_2}{I_1}\right|_{I_2=0}"
          n="4"
        />
        <P>{String.raw`Las matrices $[z]$ y $[y]$ son inversas una de la otra: $[y]=[z]^{-1}$. Si el cuadripolo es recíproco, $z_{12}=z_{21}$ e $y_{12}=y_{21}$ y los parámetros independientes se reducen de cuatro a tres.`}</P>
        <Callout title="Cuándo existen">
          <P>{String.raw`Que un juego de parámetros exista es una condición sobre la red. Un transformador ideal no tiene $z$ ni $y$ (con $V_2=nV_1$ no se puede fijar $V_1$ y $V_2$ por separado), y una impedancia en serie pura tiene $[z]$ singular, y no tiene $[y]$. Por eso tener varios juegos es útil: siempre hay alguno que existe. En el simulador, el que no existe aparece como «—».`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Constantes generales ABCD y por qué se invierte I₂">
        <P>{String.raw`Un tercer juego da las variables de la entrada en función de las de la salida:`}</P>
        <Eq
          tex="\begin{aligned}V_1&=A\,V_2-B\,I_2\\I_1&=C\,V_2-D\,I_2\end{aligned}\qquad\Longleftrightarrow\qquad\begin{bmatrix}V_1\\I_1\end{bmatrix}=\begin{bmatrix}A&B\\C&D\end{bmatrix}\begin{bmatrix}V_2\\-I_2\end{bmatrix}"
          n="5"
        />
        <P>{String.raw`$A$ y $D$ no tienen dimensiones; $B$ está en ohm y $C$ en siemens. La corriente de salida se cambia de signo ($-I_2$ es la que sale del puerto 2) para poder conectar cuadripolos en cadena: la corriente que sale de uno es la que entra al siguiente, y entonces las matrices simplemente se multiplican (ver el apunte de interconexión). Atención: cada texto trae su convención de signos; en la cátedra es la de arriba.`}</P>
        <P>{String.raw`Cada constante se mide con un ensayo: $A=V_1/V_2$ y $C=I_1/V_2$ con el puerto 2 en vacío; $B=-V_1/I_2$ y $D=-I_1/I_2$ con el puerto 2 en cortocircuito.`}</P>
        <P>{String.raw`Se pasa de $z$ a ABCD despejando. Con $I_2=0$: $V_1=z_{11}I_1$ y $V_2=z_{21}I_1$, así que $A=z_{11}/z_{21}$ y $C=1/z_{21}$. Con $V_2=0$: $z_{21}I_1+z_{22}I_2=0$, o sea $I_1=-(z_{22}/z_{21})I_2$, y entonces $D=z_{22}/z_{21}$. Para $B$ se reemplaza en $V_1$:`}</P>
        <Eq
          tex="V_1=\left(-\frac{z_{11}z_{22}}{z_{21}}+z_{12}\right)I_2\;\Rightarrow\;B=\frac{z_{11}z_{22}-z_{12}z_{21}}{z_{21}}=\frac{\Delta_z}{z_{21}}"
          n="6"
        />
        <P>{String.raw`El determinante resulta $AD-BC=\dfrac{z_{11}z_{22}}{z_{21}^2}-\dfrac{\Delta_z}{z_{21}^2}=\dfrac{z_{12}}{z_{21}}$. Entonces, si el cuadripolo es recíproco ($z_{12}=z_{21}$):`}</P>
        <Eq tex="AD-BC=1" n="7" />
        <P>{String.raw`Y si $\Delta=AD-BC\ne1$ el cuadripolo no es recíproco. En ese caso, invertir la relación (expresar la salida en función de la entrada) da la matriz $\dfrac1\Delta\begin{bmatrix}D&B\\C&A\end{bmatrix}$ actuando sobre $[V_1;\,-I_1]$, que para un recíproco es simplemente $A\leftrightarrow D$.`}</P>
      </NoteSection>

      <NoteSection title="5 · Tabla de conversión: z, y, h, g y ABCD">
        <P>{String.raw`Los otros dos juegos son los híbridos, ideales para describir transistores: $[V_1;\,I_2]=[h]\,[I_1;\,V_2]$ y $[I_1;\,V_2]=[g]\,[V_1;\,I_2]$. Para $\Delta_z=z_{11}z_{22}-z_{12}z_{21}$, $\Delta_y=y_{11}y_{22}-y_{12}y_{21}$ y $\Delta=AD-BC$, todas las conversiones son (cada una se verifica en los tests del motor, con matrices no recíprocas):`}</P>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th>Desde</th>
                <th>Hacia</th>
                <th>Matriz</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {(
                [
                  [
                    "z",
                    "y",
                    String.raw`\dfrac{1}{\Delta_z}\begin{bmatrix}z_{22}&-z_{12}\\-z_{21}&z_{11}\end{bmatrix}`,
                  ],
                  [
                    "z",
                    "ABCD",
                    String.raw`\begin{bmatrix}\dfrac{z_{11}}{z_{21}}&\dfrac{\Delta_z}{z_{21}}\\[2mm]\dfrac{1}{z_{21}}&\dfrac{z_{22}}{z_{21}}\end{bmatrix}`,
                  ],
                  [
                    "z",
                    "h",
                    String.raw`\begin{bmatrix}\dfrac{\Delta_z}{z_{22}}&\dfrac{z_{12}}{z_{22}}\\[2mm]-\dfrac{z_{21}}{z_{22}}&\dfrac{1}{z_{22}}\end{bmatrix}`,
                  ],
                  [
                    "z",
                    "g",
                    String.raw`\begin{bmatrix}\dfrac{1}{z_{11}}&-\dfrac{z_{12}}{z_{11}}\\[2mm]\dfrac{z_{21}}{z_{11}}&\dfrac{\Delta_z}{z_{11}}\end{bmatrix}`,
                  ],
                  [
                    "y",
                    "ABCD",
                    String.raw`\begin{bmatrix}-\dfrac{y_{22}}{y_{21}}&-\dfrac{1}{y_{21}}\\[2mm]-\dfrac{\Delta_y}{y_{21}}&-\dfrac{y_{11}}{y_{21}}\end{bmatrix}`,
                  ],
                  [
                    "ABCD",
                    "z",
                    String.raw`\dfrac1C\begin{bmatrix}A&\Delta\\1&D\end{bmatrix}`,
                  ],
                  [
                    "ABCD",
                    "y",
                    String.raw`\dfrac1B\begin{bmatrix}D&-\Delta\\-1&A\end{bmatrix}`,
                  ],
                  [
                    "ABCD",
                    "h",
                    String.raw`\dfrac1D\begin{bmatrix}B&\Delta\\-1&C\end{bmatrix}`,
                  ],
                  [
                    "ABCD",
                    "g",
                    String.raw`\dfrac1A\begin{bmatrix}C&-\Delta\\1&B\end{bmatrix}`,
                  ],
                ] as const
              ).map(([from, to, m]) => (
                <tr key={`${from}${to}`} className="border-t border-border">
                  <td className="py-2">{from}</td>
                  <td className="py-2">{to}</td>
                  <td className="py-2">
                    <Eq tex={m} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <P>{String.raw`Las demás salen de componer estas; por ejemplo, $[y]=[z]^{-1}$ y $[h]$ con $[g]$ también son inversas: $[g]=[h]^{-1}$. Para pasar entre dos juegos sin pasar por uno que no existe conviene despejar directamente (así lo hace el simulador, que resuelve el sistema lineal de cuatro variables y avisa si el juego pedido no existe).`}</P>
        <Callout title="Reciprocidad y simetría en cada juego">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Recíproco: $z_{12}=z_{21}$; $y_{12}=y_{21}$; $AD-BC=1$; $h_{12}=-h_{21}$ y $g_{12}=-g_{21}$ (el signo menos viene de las convenciones de polaridad). Parámetros independientes: 3.`}</P>
            </li>
            <li>
              <P>{String.raw`Simétrico (entrada y salida intercambiables): además $z_{11}=z_{22}$; $y_{11}=y_{22}$; $A=D$ (sale de identificar $[A\,B;\,C\,D]$ con $[D\,B;\,C\,A]$); $h_{11}=g_{22}$; $g_{11}=h_{22}$. Parámetros independientes: 2.`}</P>
            </li>
          </ul>
        </Callout>
      </NoteSection>

      <NoteSection title="6 · Ejemplo: parámetros de un T resistivo">
        <P>{String.raw`Un T con $Z_1=1\,\Omega$ en serie en la entrada, $Z_3=3\,\Omega$ en la rama central y $Z_2=10\,\Omega$ en serie en la salida (el circuito del final del 29/07/2024). Pedido: $z$, y de yapa los demás juegos.`}</P>
        <TwoPortT
          labels={{ z1: "1 Ω", z2: "10 Ω", z3: "3 Ω" }}
          caption="T resistivo del ejemplo."
        />
        <P>{String.raw`Con la salida abierta ($I_2=0$) por $Z_3$ circula $I_1$ y $V_1=(Z_1+Z_3)I_1$, y $V_2=Z_3I_1$ (no circula corriente por $Z_2$). Con la entrada abierta es simétrico: $z_{22}=Z_2+Z_3$. Entonces:`}</P>
        <Eq
          tex="z_{11}=Z_1+Z_3=4\,\Omega\quad z_{12}=z_{21}=Z_3=3\,\Omega\quad z_{22}=Z_2+Z_3=13\,\Omega\quad\Delta_z=4\cdot13-3\cdot3=43\,\Omega^2"
          n="8"
        />
        <P>{String.raw`Los demás salen de la tabla, y se comprueba que $AD-BC=1$ (recíproco, y no simétrico porque $A\neq D$):`}</P>
        <Eq
          tex="[y]=\frac{1}{43}\begin{bmatrix}13&-3\\-3&4\end{bmatrix}\mathrm{S}\qquad\begin{bmatrix}A&B\\C&D\end{bmatrix}=\begin{bmatrix}\tfrac43&\tfrac{43}{3}\,\Omega\\[1mm]\tfrac13\,\mathrm{S}&\tfrac{13}{3}\end{bmatrix}\qquad AD-BC=\frac{52-43}{9}=1"
          n="9"
        />
        <Eq
          tex="[h]=\begin{bmatrix}\tfrac{43}{13}&\tfrac{3}{13}\\-\tfrac{3}{13}&\tfrac{1}{13}\end{bmatrix}\qquad[g]=\begin{bmatrix}\tfrac14&-\tfrac34\\\tfrac34&\tfrac{43}{4}\end{bmatrix}"
          n="10"
        />
        <TryIt href="/simulators/cuadripolos">
          Cargar este T en el simulador (R₁=1, R₂=10, R₃=3 es el valor inicial)
        </TryIt>
      </NoteSection>

      <NoteSection title="7 · Ejemplo: parámetros a partir de ensayos">
        <P>{String.raw`Un cuadripolo se ensaya en régimen sinusoidal permanente a $\omega=4000\,\mathrm{rad/s}$ (final del 22/07/2024, reescrito). Los fasores se dan en valor pico (las funciones del enunciado son cosenos); como se trabaja con cocientes, el resultado no depende de eso. Con el puerto 2 en vacío se aplica $V_1=150\angle0^\circ$ V, entra $I_1=25\angle-45^\circ$ A y se mide $V_2=100\angle15^\circ$ V. Con el puerto 2 en cortocircuito se aplica $V_1=30\angle0^\circ$ V, entra $I_1=1{,}5\angle30^\circ$ A y por el puerto 2 entra $I_2=0{,}25\angle150^\circ$ A.`}</P>
        <TwoPortBlackBox port2="open" caption="Ensayo 1: puerto 2 en vacío." />
        <TwoPortBlackBox
          port2="short"
          caption="Ensayo 2: puerto 2 en cortocircuito."
        />
        <P>{String.raw`Con la convención de la cátedra ($I_2$ entrando, $V_1=AV_2-BI_2$):`}</P>
        <Eq
          tex="A=\frac{V_1}{V_2}\bigg|_{I_2=0}=\frac{150\angle0^\circ}{100\angle15^\circ}=1{,}5\angle-15^\circ\qquad C=\frac{I_1}{V_2}\bigg|_{I_2=0}=\frac{25\angle-45^\circ}{100\angle15^\circ}=0{,}25\angle-60^\circ\,\mathrm{S}"
          n="11"
        />
        <Eq
          tex="B=-\frac{V_1}{I_2}\bigg|_{V_2=0}=-\frac{30\angle0^\circ}{0{,}25\angle150^\circ}=120\angle30^\circ\,\Omega\qquad D=-\frac{I_1}{I_2}\bigg|_{V_2=0}=-\frac{1{,}5\angle30^\circ}{0{,}25\angle150^\circ}=6\angle60^\circ"
          n="12"
        />
        <P>{String.raw`El signo menos pasa $+180^\circ$ al ángulo: $-1/\angle150^\circ=\angle30^\circ$. Comprobación de reciprocidad: $AD-BC=9\angle45^\circ-30\angle-30^\circ=29{,}00\angle132{,}56^\circ$, que no es 1. Entonces este cuadripolo no es recíproco: o tiene fuentes dependientes, o los datos del enunciado no corresponden a una red pasiva. A partir del ABCD se obtienen $z_{11}=A/C=6\angle45^\circ\,\Omega$ y los demás parámetros en el simulador (preset «Final 22/07/2024»).`}</P>
        <Callout title="Para el examen">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Antes de empezar, escribí cuál es la convención: si el enunciado define $I_2$ saliendo, $B$ y $D$ cambian de signo.`}</P>
            </li>
            <li>
              <P>{String.raw`El vacío da $A$ y $C$ (cociente con $V_2$); el cortocircuito da $B$ y $D$ (cociente con $I_2$, con un signo menos).`}</P>
            </li>
            <li>
              <P>{String.raw`$AD-BC=1$ es la prueba rápida de reciprocidad: si da otra cosa, o te equivocaste con un ángulo, o hay fuentes dependientes.`}</P>
            </li>
            <li>
              <P>{String.raw`Un cortocircuito en el puerto 2 (para $y$, $B$ y $D$) y un vacío en el puerto 2 (para $z$, $A$ y $C$) son ensayos distintos: no mezcles las condiciones al despejar.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/cuadripolos">
          Probar los ensayos en el simulador (pestaña Mediciones)
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
