import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { ElementModelsFigure } from "@/components/diagrams/LaplaceFigures";

export const metadata: Metadata = {
  title: "Circuitos en el dominio s",
  description:
    "Modelos de R, L y C con condiciones iniciales en el dominio s y cómo resolver un transitorio de principio a fin.",
};

export default function Page() {
  return (
    <NotePage
      title="Circuitos en el dominio s"
      intro="Transformar el circuito, no la ecuación: cada elemento se reemplaza por un modelo con su condición inicial y el circuito se resuelve con las técnicas de siempre, pero con impedancias en s."
    >
      <NoteSection title="1 · Modelos de los elementos">
        <P>{String.raw`Se transforma la relación de cada elemento. Para el resistor $v=Ri$ da $V=RI$. Para el inductor, con (2) de la nota de Laplace, $v=L\,di/dt$ da $V=sLI-L\,i(0)$. Para el capacitor, $i=C\,dv/dt$ da $I=sCV-C\,v(0)$, o sea $V=I/(sC)+v(0)/s$.`}</P>
        <ElementModelsFigure />
        <P>{String.raw`Las impedancias son $Z_R=R$, $Z_L=sL$, $Z_C=1/(sC)$ y las admitancias sus inversas. La energía almacenada aparece como una fuente: una de tensión en serie con la impedancia (equivalente de Thévenin) o una de corriente en paralelo con la admitancia (equivalente de Norton). Ambos son equivalentes: $L\,i(0)/(sL)=i(0)/s$ y $(v(0)/s)\cdot sC=C\,v(0)$.`}</P>
      </NoteSection>

      <NoteSection title="2 · Kirchhoff en s y método">
        <P>{String.raw`Las leyes de Kirchhoff valen para las transformadas, porque la transformada es lineal: $\sum I(s)=0$ en un nodo y $\sum V(s)=0$ en una malla. Entonces valen divisor de tensión, nodos, mallas y Thévenin con $Z(s)$. Receta: (1) hallar $i_L(0^-)$ y $u_C(0^-)$ del circuito anterior a la conmutación; (2) dibujar el circuito para $t>0$ con los modelos del punto 1 y las fuentes transformadas ($V/s$ para un escalón); (3) resolver la incógnita en $s$; (4) antitransformar.`}</P>
      </NoteSection>

      <NoteSection title="3 · Ejemplo: RLC serie con energía almacenada">
        <P>{String.raw`$R=40\,\Omega$, $L=0{,}1\,H$, $C=10\,\mu F$. En $t=0$ se aplica un escalón $V_s=50\,V$ con $i(0)=0{,}2\,A$ y $u_C(0)=10\,V$. La malla en $s$ (modelos serie):`}</P>
        <Eq
          tex="\frac{V_s}{s}=RI+sLI-L\,i(0)+\frac{I}{sC}+\frac{v(0)}{s}\;\Rightarrow\;I(s)=\frac{(V_s-v(0))+L\,i(0)\,s}{Ls^2+Rs+1/C}=\frac{0{,}2s+400}{s^2+400s+10^6}"
          n="1"
        />
        <P>{String.raw`El denominador es la ecuación característica $s^2+2\alpha s+\omega_0^2$ con $\alpha=200$ y $\omega_0=1000$: polos $-200\pm j979{,}8$. Antitransformando:`}</P>
        <Eq tex="i(t)=0{,}4183\,e^{-200t}\cos(979{,}8\,t-61{,}44^\circ)\;A" />
        <P>{String.raw`La tensión del capacitor sale de $V_C=I/(sC)+v(0)/s=\dfrac{10s^2+24000s+5\cdot10^7}{s(s^2+400s+10^6)}$, que da`}</P>
        <Eq tex="u_C(t)=50+41{,}83\,e^{-200t}\cos(979{,}8\,t-163^\circ)\;V" />
        <Callout title="Controles">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Valor inicial: $i(0^+)=\lim sI(s)=0{,}2\,A$ y $u_C(0^+)=\lim sV_C=10\,V$, las condiciones dadas. Además $u_C(0)=50+41{,}83\cos163^\circ=10\,V$.`}</P>
            </li>
            <li>
              <P>{String.raw`Valor final: $i(\infty)=0$ y $u_C(\infty)=50\,V$ (capacitor abierto, toda la fuente sobre $C$). Los polos están en el semiplano izquierdo, así que el teorema vale.`}</P>
            </li>
            <li>
              <P>{String.raw`Método del tiempo: $i'(0^+)=(V_s-u_C(0)-R\,i(0))/L=(50-10-8)/0{,}1=320\,A/s$, igual a la derivada del resultado en $t=0$. En el dominio $t$ las dos constantes salen de $i(0)$ e $i'(0)$; acá ya estaban dentro de la ecuación (1).`}</P>
            </li>
          </ul>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Ejemplo: RC con escalón">
        <P>{String.raw`$R=1\,k\Omega$, $C=2\,\mu F$, $V=100\,V$ y $u_C(0)=20\,V$. Con el modelo serie: $I=\dfrac{V/s-v(0)/s}{R+1/(sC)}=\dfrac{80/s}{1000+5\cdot10^5/s}=\dfrac{0{,}08}{s+500}$. Entonces $i(t)=0{,}08\,e^{-500t}\,A$ y $V_C=\dfrac{100}{s}-\dfrac{80}{s+500}$, o sea $u_C=100-80\,e^{-500t}\,V$: el mismo resultado de la nota de primer orden, con $\tau=1/500=2\,ms$.`}</P>
      </NoteSection>

      <NoteSection title="5 · Anticipo: s = jω">
        <P>{String.raw`En régimen senoidal permanente $s=j\omega$: $Z_L=j\omega L$, $Z_C=1/(j\omega C)$, y el circuito en $s$ se convierte en el de fasores. Una transferencia $H(s)$ evaluada sobre el eje imaginario es la respuesta en frecuencia; los polos y ceros de $H(s)$ determinan su forma. Eso es lo que se desarrolla en funciones de transferencia y respuesta en frecuencia.`}</P>
        <Callout title="Errores típicos">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Signo de la fuente del inductor: es $-L\,i(0)$ en $V=sLI-Li(0)$; en el modelo serie queda con polaridad contraria al borne.`}</P>
            </li>
            <li>
              <P>{String.raw`Olvidar $v(0)/s$ del capacitor (tiene $1/s$) o poner $L\,i(0)$ sin $s$ en el modelo de Norton ($i(0)/s$).`}</P>
            </li>
            <li>
              <P>{String.raw`Transformar una fuente escalón como $V$ en vez de $V/s$.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/laplace-inversa">
          Antitransformar la I(s) de este ejemplo
        </TryIt>
        <TryIt href="/simulators/transitorio-rlc">
          Comparar con el simulador RLC
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
