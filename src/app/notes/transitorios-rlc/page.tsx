import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { LaplaceTable } from "@/components/diagrams/LaplaceTable";
import {
  ParallelRlcCircuit,
  SeriesRlcCircuit,
} from "@/components/diagrams/TransientCircuits";
import {
  DampingFigure,
  PolesFigure,
  SlideExampleFigure,
} from "@/components/diagrams/TransientCurves";

export const metadata: Metadata = {
  title: "Transitorios RLC de segundo orden",
  description:
    "Ecuación característica, amortiguamiento sobre, crítico y sub, resistencia crítica, escalón y excitación senoidal del RLC.",
};

export default function Page() {
  return (
    <NotePage
      title="Transitorios RLC de segundo orden"
      intro="Con dos elementos que almacenan energía la ecuación es de segundo orden y la respuesta puede ser exponencial o oscilatoria. Cómo se reconoce cada caso, cómo se plantean las condiciones iniciales y cómo se suma la fuente."
    >
      <NoteSection title="1 · Descarga del RLC serie">
        <SeriesRlcCircuit />
        <P>{String.raw`Sin fuente, la ley de tensiones da $L\,di/dt+Ri+u_C=0$ con $i=C\,du_C/dt$. Queda una ecuación homogénea de segundo orden y se busca $u_C=Ae^{pt}$:`}</P>
        <Eq
          tex="LC\,u_C''+RC\,u_C'+u_C=0\;\Rightarrow\;p^2+2\alpha p+\omega_0^2=0\qquad\alpha=\frac{R}{2L},\;\omega_0^2=\frac{1}{LC}"
          n="1"
        />
        <Eq
          tex="p_{1,2}=-\alpha\pm\sqrt{\alpha^2-\omega_0^2}\qquad\delta=\frac{\alpha}{\omega_0}"
          n="2"
        />
        <P>{String.raw`$\alpha$ es el coeficiente de amortiguamiento (en $s^{-1}$), $\omega_0$ la pulsación natural y $\delta$ el factor de amortiguamiento relativo. La misma ecuación vale para $i(t)$ y para cualquier variable del circuito: las raíces son propiedad del circuito, no de la variable.`}</P>
      </NoteSection>

      <NoteSection title="2 · Los tres casos">
        <LaplaceTable
          head={["Caso", "Condición", "Raíces", "Solución"]}
          rows={[
            [
              "Sobreamortiguado",
              "$\\delta>1$",
              "reales y distintas",
              "$A_1e^{p_1t}+A_2e^{p_2t}$",
            ],
            [
              "Crítico",
              "$\\delta=1$",
              "reales e iguales, $-\\alpha$",
              "$(A_1+A_2t)\\,e^{-\\alpha t}$",
            ],
            [
              "Subamortiguado",
              "$\\delta<1$",
              "$-\\alpha\\pm j\\omega_d$",
              "$e^{-\\alpha t}(B_1\\cos\\omega_dt+B_2\\sin\\omega_dt)=Ke^{-\\alpha t}\\cos(\\omega_dt+\\phi)$",
            ],
          ]}
          caption="con $\\omega_d=\\sqrt{\\omega_0^2-\\alpha^2}$. Si $R=0$ es $\\alpha=0$: oscilación sostenida de pulsación $\\omega_0$."
        />
        <DampingFigure />
        <PolesFigure />
        <P>{String.raw`La resistencia crítica sale de $\delta=1$: $R/2L=1/\sqrt{LC}$, o sea`}</P>
        <Eq tex="R_{crit}=2\sqrt{\frac{L}{C}}" n="3" />
        <P>{String.raw`En el serie, $R>R_{crit}$ da sobreamortiguado y $R<R_{crit}$ subamortiguado. La respuesta crítica es la más rápida que no oscila.`}</P>
      </NoteSection>

      <NoteSection title="3 · Condiciones iniciales y constantes">
        <P>{String.raw`Hay dos constantes y se necesitan dos condiciones: $u_C(0^+)=U_0$ (conmutación) y la derivada. De $i=C\,du_C/dt$ sale $u_C'(0^+)=i(0^+)/C$. Si la incógnita es la corriente, la derivada sale de la malla en $t=0^+$:`}</P>
        <Eq tex="L\frac{di}{dt}(0^+)=v_s(0^+)-R\,i(0^+)-u_C(0^+)" n="4" />
        <P>{String.raw`Para el caso sobreamortiguado con $y(0)=y_0$, $y'(0)=y_0'$: $A_1=\dfrac{y_0'-p_2y_0}{p_1-p_2}$, $A_2=\dfrac{p_1y_0-y_0'}{p_1-p_2}$. Para el crítico $A_1=y_0$, $A_2=y_0'+\alpha y_0$. Para el subamortiguado $B_1=y_0$, $B_2=(y_0'+\alpha y_0)/\omega_d$.`}</P>
        <Callout title="Ejemplo: tres valores de R">
          <P>{String.raw`$L=0{,}1\,H$, $C=10\,\mu F$ (entonces $\omega_0=1000\,rad/s$ y $R_{crit}=200\,\Omega$), capacitor cargado a $100\,V$, $i(0)=0$ (o sea $u_C'(0)=0$).`}</P>
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`$R=300\,\Omega$ ($\alpha=1500$): $p_1=-381{,}97$, $p_2=-2618{,}03$ y $u_C=117{,}08\,e^{-381{,}97t}-17{,}08\,e^{-2618{,}03t}\,V$.`}</P>
            </li>
            <li>
              <P>{String.raw`$R=200\,\Omega$ ($\alpha=1000$, doble): $u_C=100\,(1+1000t)\,e^{-1000t}\,V$.`}</P>
            </li>
            <li>
              <P>{String.raw`$R=40\,\Omega$ ($\alpha=200$, $\omega_d=979{,}8$): $u_C=100\,e^{-200t}(\cos\omega_dt+0{,}2041\sin\omega_dt)=102{,}06\,e^{-200t}\cos(979{,}8t-11{,}54^\circ)\,V$.`}</P>
            </li>
          </ul>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Escalón de continua y RLC paralelo">
        <P>{String.raw`Si en $t=0$ se aplica $V_s$ continua, la forzada es $u_C=V_s$ (capacitor abierto en continua) y la solución completa es $u_C=V_s+y(t)$, donde $y$ cumple la homogénea con $y(0)=U_0-V_s$ e $y'(0)=i(0)/C$.`}</P>
        <Callout title="Ejemplo: escalón sobre el RLC subamortiguado">
          <P>{String.raw`Mismo circuito con $R=40\,\Omega$, $V_s=50\,V$, desde el reposo. Con $y_0=-50$: $u_C=50-50\,e^{-200t}(\cos\omega_dt+0{,}2041\sin\omega_dt)$ e $i=\dfrac{V_s}{\omega_dL}e^{-200t}\sin\omega_dt$, con amplitud $0{,}5103\,A$. El máximo está en $t=\pi/\omega_d=3{,}206\,ms$ y vale $76{,}33\,V$: el sobrepico es $e^{-\pi\alpha/\omega_d}=52{,}7\,\%$.`}</P>
        </Callout>
        <ParallelRlcCircuit />
        <P>{String.raw`Para el RLC paralelo alimentado por una fuente de corriente, la ecuación para $u$ es $u''+\tfrac{1}{RC}u'+\tfrac{1}{LC}u=\dots$, de modo que`}</P>
        <Eq
          tex="\alpha=\frac{1}{2RC}\qquad\omega_0^2=\frac{1}{LC}\qquad R_{crit}=\frac12\sqrt{\frac{L}{C}}"
          n="5"
        />
        <P>{String.raw`Atención a la inversión: en el paralelo, un $R$ mayor amortigua menos. Es sobreamortiguado si $R<R_{crit}$. Con los mismos $L$ y $C$ de arriba, $R_{crit}=50\,\Omega$.`}</P>
      </NoteSection>

      <NoteSection title="5 · Excitación senoidal">
        <P>{String.raw`Con $v_s=V_m\sin(\omega t+\theta)$ la forzada es la solución fasorial: $\underline{I}=\underline{V}/\underline{Z}$ con $\underline{Z}=R+j(\omega L-1/\omega C)$ y $\underline{U}_C=\underline{I}/(j\omega C)$. A eso se le suma la natural, con constantes tales que la suma cumpla las condiciones iniciales: $y_0=u_C(0)-u_{ss}(0)$ e $y_0'=i(0)/C-u_{ss}'(0)$.`}</P>
        <Callout title="Ejemplo: a la frecuencia de resonancia">
          <P>{String.raw`$R=40\,\Omega$, $L=0{,}1\,H$, $C=10\,\mu F$, $V_m=100\,V$, $\omega=\omega_0=1000\,rad/s$. Es $Z=R=40\,\Omega$, $I=2{,}5\,A$ y $U_C=I/(\omega C)=250\,V$ (Q = 2,5). Si $u_C(0)=0$, la natural arranca en $+250\,V$ para anular la forzada y se amortigua con $e^{-200t}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="6 · Un circuito con dos almacenadores (ejemplo de cátedra)">
        <P>{String.raw`Una fuente de $10\,V$ alimenta, por $4\,\Omega$, un nodo del que cuelgan una rama $L=1\,H$ en serie con $6\,\Omega$ y un capacitor de $\tfrac14\,F$. En $t=0$ la llave pasa a una fuente $v_f=6e^{-3t}\,V$. Para $t<0$ la rama $L$–$6\,\Omega$ hace de resistencia ($L$ en corto): $i(0^-)=10/(4+6)=1\,A$ y $v(0^-)=6\,V$.`}</P>
        <P>{String.raw`Para $t>0$: $\dfrac{di}{dt}+6i=v$ y $\dfrac{v-v_f}{4}+i+\dfrac14\dfrac{dv}{dt}=0$. Eliminando $i$ (Cramer, con $s=d/dt$) queda $(s^2+7s+10)v=(s+6)v_f$, es decir`}</P>
        <Eq tex="\frac{d^2v}{dt^2}+7\frac{dv}{dt}+10v=\frac{dv_f}{dt}+6v_f" />
        <P>{String.raw`Raíces $-2$ y $-5$: reales y distintas, sobreamortiguado. La forzada tiene la forma de la excitación: $v_{f}=-9e^{-3t}$ (porque $(9-21+10)K=(-3+6)\cdot6$). Condiciones: $v(0)=6$ y, de la segunda ecuación, $v'(0)=-4i(0)-v(0)+v_f(0)=-4$. Con $v=A_1e^{-2t}+A_2e^{-5t}-9e^{-3t}$: $A_1+A_2=15$ y $-2A_1-5A_2+27=-4$, de donde $A_1=44/3$, $A_2=1/3$:`}</P>
        <Eq tex="v(t)=\tfrac{44}{3}e^{-2t}+\tfrac13e^{-5t}-9e^{-3t}\;V" />
        <SlideExampleFigure />
      </NoteSection>

      <NoteSection title="7 · Errores típicos">
        <Callout title="Para el examen">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Confundir $\alpha=R/2L$ (serie) con $\alpha=1/2RC$ (paralelo).`}</P>
            </li>
            <li>
              <P>{String.raw`Sumar la fuente a la natural sin restarla en las condiciones iniciales: las constantes se calculan con la solución completa en $t=0$.`}</P>
            </li>
            <li>
              <P>{String.raw`Plantear $i'(0)=0$ por costumbre: sale de (4) con las tensiones en $t=0^+$.`}</P>
            </li>
            <li>
              <P>{String.raw`Olvidar que el caso depende solo de $R,L,C$, no de la fuente ni de las condiciones iniciales.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/transitorio-rlc">
          Simulador del RLC serie
        </TryIt>
        <TryIt href="/notes/transformada-de-laplace">
          Siguiente: transformada de Laplace
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
