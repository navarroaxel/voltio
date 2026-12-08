import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { Rich } from "@/components/Tex";
import { TwoPortBlackBox } from "@/components/diagrams/TwoPortBlackBox";
import { TwoPortPi, TwoPortT } from "@/components/diagrams/TwoPortCircuits";
import {
  TwoPortCascade,
  TwoPortParallel,
  TwoPortSeries,
} from "@/components/diagrams/TwoPortInterconnections";

export const metadata: Metadata = {
  title: "Equivalentes e interconexión de cuadripolos",
  description:
    "Circuitos T y π equivalentes, conexión en cascada, paralelo y serie, impedancias iterativas e imagen, e impedancia de entrada con carga.",
};

export default function Page() {
  return (
    <NotePage
      title="Equivalentes e interconexión de cuadripolos"
      intro="Cómo reemplazar un cuadripolo por un T o un π, cómo se combinan cuadripolos en cascada, paralelo y serie, y las impedancias iterativas e imagen."
    >
      <NoteSection title="1 · Cuadripolos equivalentes: T y π">
        <P>{String.raw`Dos cuadripolos son equivalentes si cumplen las mismas relaciones $V(I)$, o sea, si tienen los mismos parámetros. Sirve para análisis (reemplazar un circuito por otro más simple) y para síntesis (diseñar una estructura con pocos elementos que cumpla ciertas relaciones tensión–corriente).`}</P>
        <P>{String.raw`Sea un T con $Z_1$ en serie en la entrada, $Z_2$ en serie en la salida y $Z_3$ en la rama central. Los parámetros $z$ se leen directo: con $I_2=0$ la corriente $I_1$ pasa por $Z_1$ y $Z_3$, y $V_2=Z_3I_1$; con $I_1=0$ pasa lo simétrico.`}</P>
        <TwoPortT />
        <Eq
          tex="z_{11}=Z_1+Z_3\qquad z_{22}=Z_2+Z_3\qquad z_{12}=z_{21}=Z_3"
          n="1"
        />
        <P>{String.raw`Obviamente es recíproco. Se puede ir al revés: dado un cuadripolo recíproco con sus $z$, su T equivalente tiene:`}</P>
        <Eq
          tex="Z_1=z_{11}-z_{21}\qquad Z_2=z_{22}-z_{21}\qquad Z_3=z_{21}"
          n="2"
        />
        <P>{String.raw`El dual es el $\pi$, con $Y_a$ y $Y_b$ en paralelo (una en cada puerto) e $Y_c$ en serie. Con $V_2=0$ la rama $Y_b$ queda en cortocircuito, entonces $y_{11}=Y_a+Y_c$ e $y_{22}=Y_b+Y_c$, y como $y_{12}=I_1/V_2|_{V_1=0}$ circula por $Y_c$ en sentido contrario, $y_{12}=y_{21}=-Y_c$:`}</P>
        <TwoPortPi />
        <Eq
          tex="Y_a=y_{11}+y_{21}\qquad Y_b=y_{22}+y_{21}\qquad Y_c=-y_{21}"
          n="3"
        />
        <Callout title="Un equivalente matemático, no siempre realizable">
          <P>{String.raw`Las fórmulas (2) y (3) restan y cambian de signo, así que las ramas pueden dar resistencia negativa o inductancias negativas. Es un equivalente matemático que puede no armarse con elementos pasivos. Y solo existe si el cuadripolo es recíproco (con tres parámetros alcanza un T o un π; con cuatro, no).`}</P>
        </Callout>
        <P>{String.raw`Ejemplo clásico: dos inductancias acopladas, con $L_1$, $L_2$ y mutua $M$. Sus parámetros son $z_{11}=L_1s$, $z_{22}=L_2s$, $z_{12}=z_{21}=Ms$, y el T equivalente es $Z_1=(L_1-M)s$, $Z_2=(L_2-M)s$, $Z_3=Ms$. Con $L_1=1$ mH, $L_2=4$ mH y $M=2$ mH (acoplamiento perfecto, $k=1$) queda $Z_1=-1$ mH, $Z_2=2$ mH, $Z_3=2$ mH: una inductancia negativa, que no se puede construir pero sí usar para analizar.`}</P>
        <P>{String.raw`Ejemplo numérico: el T de $Z_1=1\,\Omega$, $Z_3=3\,\Omega$, $Z_2=10\,\Omega$ tiene $[y]=\frac1{43}\begin{bmatrix}13&-3\\-3&4\end{bmatrix}$ S (ver el apunte de parámetros). Su π equivalente es $Y_a=10/43$ S, $Y_b=1/43$ S, $Y_c=3/43$ S, es decir $Z_a=4{,}3\,\Omega$, $Z_b=43\,\Omega$ y $Z_c=43/3=14{,}33\,\Omega$: la transformación estrella-triángulo de siempre.`}</P>
        <TryIt href="/simulators/cuadripolos">
          Ver el T y el π equivalentes de cualquier circuito
        </TryIt>
      </NoteSection>

      <NoteSection title="2 · Conexión en cascada">
        <P>{String.raw`La salida de un cuadripolo alimenta la entrada del siguiente. Para eso se definieron los ABCD con $-I_2$: la corriente que sale del primero es la que entra al segundo, y las tensiones coinciden.`}</P>
        <TwoPortCascade />
        <Eq
          tex="\begin{bmatrix}V_1\\I_1\end{bmatrix}=\begin{bmatrix}A_a&B_a\\C_a&D_a\end{bmatrix}\begin{bmatrix}V_{2a}\\-I_{2a}\end{bmatrix}=\begin{bmatrix}A_a&B_a\\C_a&D_a\end{bmatrix}\begin{bmatrix}A_b&B_b\\C_b&D_b\end{bmatrix}\begin{bmatrix}V_2\\-I_2\end{bmatrix}"
          n="4"
        />
        <P>{String.raw`La matriz de la cascada es el producto, en el orden de la señal. El producto de matrices no conmuta: invertir el orden de las etapas cambia el resultado (salvo casos particulares).`}</P>
        <P>{String.raw`Ejemplo: dos T iguales de $1\,\Omega$, $10\,\Omega$ y $3\,\Omega$ en cascada. Cada uno tiene $\begin{bmatrix}A&B\\C&D\end{bmatrix}=\begin{bmatrix}4/3&43/3\\1/3&13/3\end{bmatrix}$ y el producto da:`}</P>
        <Eq
          tex="\begin{bmatrix}\tfrac43&\tfrac{43}{3}\\\tfrac13&\tfrac{13}{3}\end{bmatrix}^2=\begin{bmatrix}\tfrac{59}{9}&\tfrac{731}{9}\,\Omega\\\tfrac{17}{9}\,\mathrm{S}&\tfrac{212}{9}\end{bmatrix}\qquad AD-BC=1"
          n="5"
        />
        <P>{String.raw`El determinante de un producto es el producto de los determinantes: la cascada de recíprocos es recíproca.`}</P>
      </NoteSection>

      <NoteSection title="3 · Conexión en paralelo y en serie">
        <P>{String.raw`En el paralelo las tensiones de los puertos son comunes y las corrientes se suman, así que conviene usar los parámetros $y$:`}</P>
        <TwoPortParallel />
        <Eq
          tex="\begin{bmatrix}I_1\\I_2\end{bmatrix}=\begin{bmatrix}I_{1a}\\I_{2a}\end{bmatrix}+\begin{bmatrix}I_{1b}\\I_{2b}\end{bmatrix}=([y_a]+[y_b])\begin{bmatrix}V_1\\V_2\end{bmatrix}"
          n="6"
        />
        <P>{String.raw`En la conexión en serie son comunes las corrientes y se suman las tensiones: se suman las matrices $z$.`}</P>
        <TwoPortSeries />
        <Eq tex="[z]=[z_a]+[z_b]" n="7" />
        <Callout title="Cuándo valen estas sumas">
          <P>{String.raw`Valen si las relaciones de cada cuadripolo no se alteran por la conexión del otro. Ejemplo: si el cuadripolo $b$ tiene un cable entre los bornes inferiores de entrada y salida y el $a$ no, al ponerlos en paralelo se cortocircuita una rama del $a$ y sus parámetros $y$ dejan de valer.`}</P>
          <P>{String.raw`El problema son las corrientes de circulación: se sigue cumpliendo la ley de Kirchhoff de corrientes en cada puerto del conjunto, pero no necesariamente en cada cuadripolo (lo que entra por un terminal del puerto de $a$ ya no es igual a lo que sale por el otro). Para asegurarlo se agrega un transformador ideal de aislación 1:1 en la entrada o la salida de cualquiera de los dos; así se cumple la corriente en cada uno y valen los parámetros individuales. Si no se cumple, puede haber problemas al aplicar las fórmulas, aunque no necesariamente.`}</P>
        </Callout>
        <P>{String.raw`Con esto se analizan cuadripolos clásicos: la T puenteada es el paralelo de la T simple y otro cuadripolo (una rama en serie), y la serie de dos cuadripolos; y el lattice simétrico cargado con $Z_L$ se redibuja como un puente de Wheatstone.`}</P>
      </NoteSection>

      <NoteSection title="4 · Impedancia de entrada y ganancia con carga">
        <TwoPortBlackBox
          port2="load"
          caption="Cuadripolo cargado con Z_L en el puerto 2."
        />
        <P>{String.raw`Con la carga en el puerto 2 se cumple $V_2=-Z_LI_2$ (la corriente $-I_2$ es la que sale). Reemplazando en las ecuaciones ABCD:`}</P>
        <Eq
          tex="Z_{in}=\frac{V_1}{I_1}=\frac{AV_2-BI_2}{CV_2-DI_2}=\frac{AZ_L+B}{CZ_L+D}\qquad\frac{V_2}{V_1}=\frac{Z_L}{AZ_L+B}\qquad\frac{-I_2}{I_1}=\frac{1}{CZ_L+D}"
          n="8"
        />
        <P>{String.raw`Casos límite: en vacío ($Z_L\to\infty$) $Z_{in}=A/C$ y $V_2/V_1=1/A$; en cortocircuito ($Z_L=0$) $Z_{in}=B/D$.`}</P>
        <P>{String.raw`Ejemplo con el T de $1$, $10$ y $3\,\Omega$ ($A=4/3$, $B=43/3$, $C=1/3$, $D=13/3$) y $Z_L=7\,\Omega$:`}</P>
        <Eq
          tex="Z_{in}=\frac{\tfrac43\cdot7+\tfrac{43}{3}}{\tfrac13\cdot7+\tfrac{13}{3}}=3{,}55\,\Omega\qquad\frac{V_2}{V_1}=\frac{7}{\tfrac43\cdot7+\tfrac{43}{3}}=\frac{21}{71}=0{,}296"
          n="9"
        />
        <P>{String.raw`Es el mismo resultado que $z_{11}-\dfrac{z_{12}z_{21}}{z_{22}+Z_L}=4-\dfrac{9}{20}=3{,}55\,\Omega$ con los $z$.`}</P>
      </NoteSection>

      <NoteSection title="5 · Impedancias iterativas e imagen">
        <P>{String.raw`Son parámetros de otro tipo, que se usan sobre todo en telecomunicaciones. Imaginá una cadena infinita de cuadripolos iguales conectados en cascada: la impedancia vista desde la entrada de cualquiera de ellos es siempre la misma, $Z_{k1}$, y se llama impedancia iterativa del lado 1. Cargar el secundario con $Z_{k1}$ equivale, para el primer cuadripolo, a tener atrás la cadena infinita: desde el primario se ve $Z_{k1}$ de nuevo. Análogamente $Z_{k2}$ mirando una cadena infinita hacia el otro lado.`}</P>
        <P>{String.raw`Para un cuadripolo recíproco hace falta un tercer parámetro: la constante iterativa de transferencia $\Gamma$, con $e^{\Gamma}=I_1/(-I_2)$ cuando la carga es $Z_{k1}$ (régimen sinusoidal). $\mathrm{Re}(\Gamma)$ es la relación logarítmica de corrientes (nepers) y $\mathrm{Im}(\Gamma)$ el desfasaje. Como $V_1=Z_{k1}I_1$ y $V_2=-Z_{k1}I_2$, vale también $V_1/V_2=e^{\Gamma}$.`}</P>
        <P>{String.raw`Se obtienen con la impedancia de entrada cargada: exigir $Z_{in}=Z_L=Z_{k1}$ en (8) da una ecuación de segundo grado, $CZ^2+(D-A)Z-B=0$. Y para $\Gamma$: $e^{\Gamma}=CZ_{k1}+D$, que cumple $e^{2\Gamma}-(A+D)e^{\Gamma}+1=0$ (con $AD-BC=1$), o sea:`}</P>
        <Eq
          tex="Z_{k1}=\frac{(A-D)+\sqrt{(A-D)^2+4BC}}{2C}\qquad\cosh\Gamma=\frac{A+D}{2}"
          n="10"
        />
        <P>{String.raw`$Z_{k2}$ sale igual con $A$ y $D$ intercambiados (matriz inversa), y $\Gamma$ no cambia: una cadena iterativa atenúa igualmente en los dos sentidos. En una cadena doblemente infinita, las impedancias vistas a izquierda y derecha de cada punto no son iguales en general.`}</P>
        <P>{String.raw`Si el cuadripolo, además de recíproco, es simétrico ($A=D$), los parámetros se reducen a dos: una única impedancia característica $Z_0$ y $\Gamma$:`}</P>
        <Eq
          tex="Z_0=\sqrt{\frac{B}{C}}\qquad\Gamma=\operatorname{arcosh}A\qquad A=D=\cosh\Gamma,\;B=Z_0\sinh\Gamma,\;C=\frac{\sinh\Gamma}{Z_0}"
          n="11"
        />
        <P>{String.raw`Para $\sinh\Gamma$ se usa $\sinh\Gamma=\sqrt{\cosh^2\Gamma-1}=\sqrt{A^2-1}=\sqrt{BC}$, porque $A^2-BC=1$; de ahí salen $B$ y $C$.`}</P>
        <P>{String.raw`Ejemplo: un T simétrico de $Z_1=Z_2=100\,\Omega$ y $Z_3=400\,\Omega$ tiene $A=D=1{,}25$, $B=225\,\Omega$, $C=2{,}5$ mS. Entonces $Z_0=\sqrt{225/0{,}0025}=300\,\Omega$ y $\cosh\Gamma=1{,}25$ da $e^{\Gamma}=2$, es decir $\Gamma=\ln2=0{,}693$ Np (la corriente se reduce a la mitad en cada etapa, con el desfasaje nulo).`}</P>
        <P>{String.raw`Impedancias imagen: ahora la cadena doblemente infinita tiene cuadripolos iguales conectados alternadamente (puerto 1 con puerto 1, puerto 2 con puerto 2). Desde las posiciones tipo $a$ se ve la misma impedancia a izquierda y derecha, $Z_{I1}$; desde las tipo $b$, $Z_{I2}$. Se definen por: si el secundario se carga con $Z_{I2}$, el primario ve $Z_{I1}$, y si el primario se carga con $Z_{I1}$, el secundario ve $Z_{I2}$. Imponiendo las dos condiciones con $Z_{in}=(AZ+B)/(CZ+D)$ resulta:`}</P>
        <Eq
          tex="Z_{I1}=\sqrt{\frac{AB}{CD}}\qquad Z_{I2}=\sqrt{\frac{BD}{AC}}\qquad e^{\theta}=\sqrt{\frac{V_1I_1}{V_2(-I_2)}}=\sqrt{AD}+\sqrt{BC}"
          n="12"
        />
        <P>{String.raw`La constante imagen $\theta$ es el tercer parámetro. Si el cuadripolo es simétrico, $Z_{I1}=Z_{I2}=Z_0$ y $\theta=\Gamma$.`}</P>
        <Callout title="Distinguirlas">
          <P>{String.raw`Iterativa: una sola carga que, puesta en la salida, hace que la entrada vea esa misma impedancia (cadena de cuadripolos iguales conectados en el mismo sentido). Imagen: una impedancia por puerto, cada una adaptada a la otra (cadena alternada). En un cuadripolo simétrico las cuatro coinciden y valen $\sqrt{B/C}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="6 · Recapitulación">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th>Conexión o magnitud</th>
                <th>Qué es común</th>
                <th>Cómo se combina</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {(
                [
                  [
                    String.raw`Cascada`,
                    String.raw`$V_2$ y $-I_2$ de $a$ son $V_1$ e $I_1$ de $b$`,
                    String.raw`producto de ABCD, en orden`,
                  ],
                  [
                    String.raw`Paralelo`,
                    String.raw`tensiones de cada puerto`,
                    String.raw`suma de $y$`,
                  ],
                  [
                    String.raw`Serie`,
                    String.raw`corrientes de cada puerto`,
                    String.raw`suma de $z$`,
                  ],
                  [
                    String.raw`T equivalente`,
                    String.raw`recíproco, desde $z$`,
                    String.raw`$z_{11}-z_{21}$, $z_{22}-z_{21}$, $z_{21}$`,
                  ],
                  [
                    String.raw`π equivalente`,
                    String.raw`recíproco, desde $y$`,
                    String.raw`$y_{11}+y_{21}$, $y_{22}+y_{21}$, $-y_{21}$`,
                  ],
                  [
                    String.raw`Simétrico`,
                    String.raw`recíproco y $A=D$`,
                    String.raw`$Z_0=\sqrt{B/C}$, $\Gamma=\operatorname{arcosh}A$`,
                  ],
                ] as const
              ).map((r) => (
                <tr key={r[0]} className="border-t border-border">
                  {r.map((t, i) => (
                    <td key={i} className="py-2">
                      <Rich text={t} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TryIt href="/simulators/cuadripolos">
          Ver impedancias iterativas e imagen en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
