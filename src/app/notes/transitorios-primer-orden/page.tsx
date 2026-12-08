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
  RcDischargeCircuit,
  RcStepCircuit,
  RlDischargeCircuit,
  RlStepCircuit,
} from "@/components/diagrams/TransientCircuits";
import {
  SwitchingAngleFigure,
  TauFigure,
} from "@/components/diagrams/TransientCurves";
import { LaplaceTable } from "@/components/diagrams/LaplaceTable";

export const metadata: Metadata = {
  title: "Transitorios de primer orden",
  description:
    "Descarga y carga de RC y RL, constante de tiempo, solución natural más forzada, leyes de conmutación y excitación senoidal.",
};

export default function Page() {
  return (
    <NotePage
      title="Transitorios de primer orden"
      intro="Qué pasa con las tensiones y corrientes de un circuito con un solo elemento que almacena energía cuando una llave cambia de posición: cómo se descarga, cómo responde a un escalón y cómo resolver cualquier caso con un único método."
    >
      <NoteSection title="1 · Descarga de un capacitor y de un inductor">
        <P>{String.raw`Un capacitor cargado a $U_0$ se conecta a una resistencia $R$ en $t=0$. Para $t>0$ no hay fuente: la ley de Kirchhoff de tensiones da $u_C=R\,i$ con $i=-C\,du_C/dt$ (la corriente sale del capacitor), o sea una ecuación diferencial homogénea de primer orden:`}</P>
        <Eq
          tex="RC\frac{du_C}{dt}+u_C=0\;\Rightarrow\;u_C(t)=U_0\,e^{-t/RC}\qquad i(t)=\frac{U_0}{R}e^{-t/RC}"
          n="1"
        />
        <P>{String.raw`Con un inductor que arranca con $I_0$ la ecuación es $L\,di/dt+R\,i=0$ y la solución es análoga:`}</P>
        <Eq
          tex="L\frac{di}{dt}+Ri=0\;\Rightarrow\;i(t)=I_0\,e^{-Rt/L}\qquad u_L(t)=-RI_0\,e^{-Rt/L}"
          n="2"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <RcDischargeCircuit />
          <RlDischargeCircuit />
        </div>
        <P>{String.raw`En los dos casos la solución es una exponencial decreciente cuya rapidez la fija la constante de tiempo:`}</P>
        <Eq tex="\tau_{RC}=RC\qquad\tau_{RL}=\frac{L}{R}" n="3" />
      </NoteSection>

      <NoteSection title="2 · Qué significa τ">
        <TauFigure />
        <P>{String.raw`Para $x(t)=x_0\,e^{-t/\tau}$: la tangente en $t=0$ tiene pendiente $-x_0/\tau$, así que corta el eje (la asíntota) justo en $t=\tau$. Después de $\tau$ la variable perdió el $63{,}2\,\%$ de su cambio total (queda $e^{-1}=36{,}8\,\%$). Se considera extinguido el transitorio a los $5\tau$.`}</P>
        <LaplaceTable
          head={["$t$", "$e^{-t/\\tau}$ (lo que queda)", "cambio completado"]}
          rows={[
            ["$\\tau$", "36,8 %", "63,2 %"],
            ["$2\\tau$", "13,5 %", "86,5 %"],
            ["$3\\tau$", "5,0 %", "95,0 %"],
            ["$4\\tau$", "1,8 %", "98,2 %"],
            ["$5\\tau$", "0,67 %", "99,3 %"],
          ]}
        />
        <Callout title="Ejemplo: descarga de un RC">
          <P>{String.raw`Un capacitor de $10\,\mu F$ cargado a $100\,V$ se descarga por $R=2\,k\Omega$. Entonces $\tau=RC=20\,ms$ y la corriente inicial es $U_0/R=50\,mA$. La tensión llega a $10\,V$ cuando $e^{-t/\tau}=0{,}1$, o sea $t=\tau\ln10=46{,}05\,ms$. La energía inicial $\tfrac12CU_0^2=50\,mJ$ se disipa toda en $R$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Escalón: respuesta natural más forzada">
        <div className="grid gap-4 sm:grid-cols-2">
          <RcStepCircuit />
          <RlStepCircuit />
        </div>
        <P>{String.raw`Si en $t=0$ se conecta una fuente continua $V$ al RC, para $t>0$ vale $RC\,du_C/dt+u_C=V$. La solución general es la suma de la forzada (una solución particular, la de régimen permanente) y la natural (la solución de la homogénea):`}</P>
        <Eq tex="x(t)=x_f+\big(x(0^+)-x_f\big)\,e^{-t/\tau}" n="4" />
        <P>{String.raw`Para el RC, $x=u_C$ y $x_f=V$ (en continua el capacitor es un circuito abierto). Para el RL, $x=i$ y $x_f=V/R$ (el inductor es un cortocircuito). La constante de la natural se fija con el valor inicial $x(0^+)$.`}</P>
        <Callout title="Ejemplo: RC con carga inicial">
          <P>{String.raw`$V=100\,V$, $R=1\,k\Omega$, $C=2\,\mu F$ y $u_C(0)=20\,V$. Es $\tau=2\,ms$ y $u_C=100-80\,e^{-t/\tau}$. Llega a $90\,V$ cuando $80\,e^{-t/\tau}=10$, es decir $t=\tau\ln8=4{,}159\,ms$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Leyes de conmutación y método general">
        <P>{String.raw`Como la energía no puede cambiar instantáneamente (con potencia finita), no saltan la tensión del capacitor ni la corriente del inductor:`}</P>
        <Eq tex="u_C(0^-)=u_C(0^+)\qquad i_L(0^-)=i_L(0^+)" n="5" />
        <P>{String.raw`Cualquier otra variable (la corriente de un capacitor, la tensión de un inductor, las corrientes de las resistencias) puede dar un salto en $t=0$. Un elemento sin energía almacenada se comporta en $t=0^+$ como un cortocircuito (capacitor descargado) o como un circuito abierto (inductor sin corriente).`}</P>
        <P>{String.raw`Método para un circuito con un solo elemento de almacenamiento y cualquier cantidad de resistencias y fuentes:`}</P>
        <ol className="ml-5 list-decimal space-y-1">
          <li>
            <P>{String.raw`Régimen para $t<0$: hallar $u_C(0^-)$ o $i_L(0^-)$ y pasarlo a $0^+$ con (5).`}</P>
          </li>
          <li>
            <P>{String.raw`Para $t>0$ reemplazar todo lo que ve el elemento por su equivalente de Thévenin: $V_{th}$ y $R_{th}$.`}</P>
          </li>
          <li>
            <P>{String.raw`$\tau=R_{th}C$ o $\tau=L/R_{th}$; valor final con el elemento en continua: $u_C(\infty)=V_{th}$, $i_L(\infty)=V_{th}/R_{th}$.`}</P>
          </li>
          <li>
            <P>{String.raw`Armar $x(t)$ con (4) y calcular las demás variables a partir de $x(t)$.`}</P>
          </li>
        </ol>
        <Callout title="Ejemplo: RL con dos resistencias">
          <P>{String.raw`Una fuente de $24\,V$ con $R_1=12\,\Omega$ alimenta, en $t=0$, un nodo al que van en paralelo $R_2=6\,\Omega$ y un inductor de $0{,}4\,H$ sin corriente. Visto desde el inductor: $V_{th}=24\cdot6/(12+6)=8\,V$ y $R_{th}=12\parallel6=4\,\Omega$. Entonces $\tau=0{,}4/4=0{,}1\,s$, $i_L(\infty)=8/4=2\,A$ (todo pasa por $R_1$: $24/12$) y`}</P>
          <Eq tex="i_L(t)=2\big(1-e^{-10t}\big)\,A\qquad u_L(t)=8\,e^{-10t}\,V" />
        </Callout>
      </NoteSection>

      <NoteSection title="5 · Excitación senoidal: el ángulo de cierre">
        <P>{String.raw`Si la fuente es $v=V_m\sin(\omega t+\theta)$ y se cierra la llave en $t=0$ sobre un RL sin corriente, la forzada es la senoide permanente y la natural es una exponencial que compensa su valor en $t=0$:`}</P>
        <Eq
          tex="i(t)=I\sin(\omega t+\theta-\varphi)-I\sin(\theta-\varphi)\,e^{-t/\tau}\quad I=\frac{V_m}{\sqrt{R^2+\omega^2L^2}},\;\varphi=\arctan\frac{\omega L}{R}"
          n="6"
        />
        <P>{String.raw`El tamaño del transitorio depende del instante de cierre: si $\theta=\varphi$ no hay transitorio, y si $\theta-\varphi=\pm90^\circ$ es máximo.`}</P>
        <SwitchingAngleFigure />
        <Callout title="Ejemplo numérico (ilustrativo)">
          <P>{String.raw`$R=10\,\Omega$, $L=50\,mH$, $V_m=100\,V$, $\omega=1000\,rad/s$: $I=1{,}961\,A$, $\varphi=78{,}69^\circ$, $\tau=5\,ms$. Con el peor ángulo de cierre ($\theta=\varphi-90^\circ$) la corriente llega a $3{,}02\,A$ en $t\approx3{,}0\,ms$, unas $1{,}54$ veces la amplitud permanente.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="6 · Errores típicos">
        <Callout title="Para el examen">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Usar $x(0^-)$ de una variable que sí salta: solo se conservan $u_C$ e $i_L$.`}</P>
            </li>
            <li>
              <P>{String.raw`Calcular $\tau$ con la $R$ original en vez de $R_{th}$ vista desde el elemento.`}</P>
            </li>
            <li>
              <P>{String.raw`Olvidar que $\tau=L/R$: un $R$ mayor hace el RL más rápido, mientras que en el RC hace más lento.`}</P>
            </li>
            <li>
              <P>{String.raw`Escribir $x_f$ con el elemento "como en $t=0^+$" en lugar de como en continua (capacitor abierto, inductor en corto).`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/transitorio-rlc">
          Simulador de primer orden
        </TryIt>
        <TryIt href="/notes/transitorios-rlc">
          Siguiente: transitorios RLC
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
