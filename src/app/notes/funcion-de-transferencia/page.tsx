import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { PoleStepGallery } from "@/components/diagrams/PoleStepGallery";
import { BodeNonMinimumFigure } from "@/components/diagrams/BodeFigures";

export const metadata: Metadata = {
  title: "Función de transferencia, polos y ceros",
  description:
    "Definición de la función de transferencia, las cuatro funciones de un circuito, polos, ceros, forma de Bode, estabilidad y respuesta al escalón.",
};

export default function Page() {
  return (
    <NotePage
      title="Función de transferencia, polos y ceros"
      intro="Cómo caracterizar un sistema lineal con una sola función de s: qué es, cómo se obtiene de un circuito, de una ecuación diferencial o de una respuesta al escalón, y qué dicen sus polos y ceros."
    >
      <NoteSection title="1 · Definición">
        <P>{String.raw`Para un sistema lineal e invariante en el tiempo (LTI), la función de transferencia es el cociente entre la transformada de Laplace de la salida (respuesta) y la de la entrada (excitación), con condiciones iniciales nulas:`}</P>
        <Eq tex="G(s)=\frac{Y(s)}{U(s)}" n="1" />
        <P>{String.raw`Como $s=\sigma+j\omega$ es complejo, $G(s)$ tiene módulo y fase. Con condiciones iniciales nulas, la salida ante cualquier entrada es $Y(s)=G(s)U(s)$: la función de transferencia contiene todo lo que el sistema hace por sí mismo. La definición vale para sistemas de cualquier naturaleza (eléctricos, mecánicos, térmicos).`}</P>
        <P>{String.raw`En un circuito la entrada y la salida pueden ser una tensión o una corriente en cualquier parte, así que hay cuatro funciones de transferencia posibles:`}</P>
        <Eq tex="\frac{V_o(s)}{V_i(s)}\ \text{(ganancia de tensión)}\quad\frac{I_o(s)}{I_i(s)}\ \text{(ganancia de corriente)}\quad\frac{V_o(s)}{I_i(s)}\ \text{(impedancia)}\quad\frac{I_o(s)}{V_i(s)}\ \text{(admitancia)}" />
      </NoteSection>

      <NoteSection title="2 · Numerador, denominador, ceros y polos">
        <P>{String.raw`Para un sistema de parámetros concentrados, $G(s)=N(s)/D(s)$ con polinomios de coeficientes reales. Las raíces de $N(s)=0$ son los ceros $c_1,c_2,\dots$ y las de $D(s)=0$ son los polos $p_1,p_2,\dots$:`}</P>
        <Eq
          tex="G(s)=K\,\frac{(s-c_1)(s-c_2)\cdots(s-c_m)}{(s-p_1)(s-p_2)\cdots(s-p_n)}"
          n="2"
        />
        <P>{String.raw`Los polos y ceros pueden ser reales o complejos conjugados (si hay uno complejo, aparece su conjugado), simples o múltiples. El orden del sistema es el grado de $D(s)$.`}</P>
        <P>{String.raw`Forma de Bode. Se escribe cada factor de modo que su término independiente valga 1. Lo que queda afuera es la ganancia de Bode $K_B$ (y las potencias de $s$ si hay polos o ceros en el origen):`}</P>
        <Eq
          tex="G(s)=K_B\,\frac{(1+s/\omega_{c1})\cdots}{(1+s/\omega_{p1})\cdots}\qquad K_B=K\,\frac{\prod(-c_i)}{\prod(-p_j)}"
          n="3"
        />
        <P>{String.raw`Con $s=0$ todos los factores valen 1: $G(0)=K_B$ (si no hay polos ni ceros en el origen). Es la ganancia en continua.`}</P>
      </NoteSection>

      <NoteSection title="3 · Cómo se obtiene G(s)">
        <P>{String.raw`De un circuito: se reemplaza cada elemento por su impedancia, $R$, $sL$ y $1/(sC)$, y se aplican divisores y leyes de Kirchhoff. Para el RC serie con salida en el capacitor:`}</P>
        <Eq tex="G(s)=\frac{V_C}{V_i}=\frac{1/(sC)}{R+1/(sC)}=\frac{1}{1+sRC}=\frac{1}{1+s\tau}" />
        <P>{String.raw`Con $R=1\,\text{k}\Omega$ y $C=100\,\text{nF}$ es $\tau=RC=0{,}1$ ms, un polo en $s=-10^4$ rad/s.`}</P>
        <P>{String.raw`De una ecuación diferencial: se transforma con condiciones iniciales nulas ($d/dt\to s$). Para $a\,\dot y+y=b\,u$ queda $G=b/(1+as)$. Para el RLC serie con salida en $C$, $LC\,\ddot v_C+RC\,\dot v_C+v_C=u$ da:`}</P>
        <Eq
          tex="G(s)=\frac{1}{LCs^2+RCs+1}=\frac{\omega_n^2}{s^2+2\delta\omega_n s+\omega_n^2}\qquad\omega_n=\frac{1}{\sqrt{LC}},\ \delta=\frac{R}{2}\sqrt{\frac{C}{L}}"
          n="4"
        />
        <P>{String.raw`Con $L=1$ mH, $C=1\,\mu$F y $R=20\,\Omega$: $\omega_n=31\,623$ rad/s y $\delta=0{,}316$ (subamortiguado).`}</P>
        <P>{String.raw`De una respuesta al escalón. Ejemplo de examen: con entrada $15\,u(t)$ V la salida medida es $v_o(t)=[10+30e^{-20t}-40e^{-30t}]u(t)$ V. Se transforma la salida y se divide por la entrada $V_i=15/s$:`}</P>
        <Eq tex="V_o(s)=\frac{10}{s}+\frac{30}{s+20}-\frac{40}{s+30}=\frac{600(s+10)}{s(s+20)(s+30)}" />
        <Eq tex="G(s)=\frac{V_o}{V_i}=\frac{40(s+10)}{(s+20)(s+30)}=\frac{2}{3}\,\frac{1+s/10}{(1+s/20)(1+s/30)}" />
        <P>{String.raw`Un cero en $-10$ y dos polos en $-20$ y $-30$. Control: $G(0)=2/3$ (−3,52 dB) y $v_o(\infty)=15\cdot 2/3=10$ V, coincide con el término constante de $v_o(t)$.`}</P>
        <Callout title="Atajo útil">
          <P>{String.raw`Los exponentes de la respuesta temporal son los polos del sistema ($-20$ y $-30$) o del escalón (el $1/s$ da el término constante). Los coeficientes dependen también de los ceros.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Estabilidad y posición de los polos">
        <P>{String.raw`Cada polo $p$ aporta a la respuesta un término $e^{pt}$ (si es complejo, $e^{\sigma t}\cos(\omega t+\varphi)$). Por eso:`}</P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Todos los polos con $\text{Re}(p)<0$: el sistema es estable, las exponenciales se apagan.`}</P>
          </li>
          <li>
            <P>{String.raw`Algún polo con $\text{Re}(p)>0$: inestable, la respuesta crece.`}</P>
          </li>
          <li>
            <P>{String.raw`Polos simples sobre el eje imaginario: oscilación sostenida (límite de estabilidad).`}</P>
          </li>
        </ul>
        <PoleStepGallery />
        <P>{String.raw`Los ceros no cambian la estabilidad: modifican cuánto pesa cada modo en la respuesta.`}</P>
      </NoteSection>

      <NoteSection title="5 · Formas estándar de primer y segundo orden">
        <P>{String.raw`Primer orden: $G=K/(1+\tau s)$. Escalón: $y=K(1-e^{-t/\tau})$; en $t=\tau$ alcanza el 63,2 % y se asienta (2 %) en $\approx4\tau$.`}</P>
        <P>{String.raw`Segundo orden: $G=K\omega_n^2/(s^2+2\delta\omega_n s+\omega_n^2)$, con polos $s=-\delta\omega_n\pm\omega_n\sqrt{\delta^2-1}$.`}</P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`$\delta>1$: dos polos reales, sobreamortiguado.`}</P>
          </li>
          <li>
            <P>{String.raw`$\delta=1$: polo doble real, crítico.`}</P>
          </li>
          <li>
            <P>{String.raw`$0<\delta<1$: complejos conjugados, subamortiguado, frecuencia amortiguada $\omega_d=\omega_n\sqrt{1-\delta^2}$.`}</P>
          </li>
          <li>
            <P>{String.raw`$\delta=0$: imaginarios puros, oscilación sin amortiguar.`}</P>
          </li>
        </ul>
        <P>{String.raw`Para $0<\delta<1$ el escalón da sobrepico $M_p=e^{-\pi\delta/\sqrt{1-\delta^2}}$, tiempo de pico $t_p=\pi/\omega_d$ y asentamiento (2 %) $t_s\approx4/(\delta\omega_n)$. Con $\delta=0{,}5$, $M_p=16{,}3\,\%$; con $\delta=0{,}3$, $37{,}2\,\%$. En el RLC del ejemplo ($\delta=0{,}316$): $M_p=35{,}1\,\%$, $t_p=105$ µs y $t_s\approx0{,}4$ ms.`}</P>
        <TryIt href="/simulators/polos-y-ceros">
          Mover polos y ver el escalón
        </TryIt>
      </NoteSection>

      <NoteSection title="6 · Fase mínima, no mínima y pasa-todo">
        <P>{String.raw`Un sistema con todos los polos y ceros en el semiplano izquierdo es de fase mínima. Si tiene algún cero en el semiplano derecho es de fase no mínima: el módulo es el mismo que el del cero reflejado, pero la fase es peor (más retraso). Un cero y un polo simétricos respecto del eje imaginario forman un pasa-todo $(1-s)/(1+s)$: módulo 1 para toda frecuencia, solo cambia la fase.`}</P>
        <P>{String.raw`En el tiempo, el cero en el semiplano derecho produce una respuesta que arranca en sentido contrario. Para el pasa-todo, $Y(s)=\frac{1-s}{s(1+s)}=\frac1s-\frac{2}{s+1}$, así que $y(t)=1-2e^{-t}$: vale $-1$ en $t=0^+$ y termina en $+1$.`}</P>
        <BodeNonMinimumFigure />
        <Callout title="Errores típicos">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Olvidar que $G(s)=Y/U$ supone condiciones iniciales cero: con energía inicial, la salida tiene un término extra.`}</P>
            </li>
            <li>
              <P>{String.raw`Confundir $K$ con $K_B$: $K_B$ es el valor con cada factor normalizado a 1 (ejemplo: $K=40$, $K_B=2/3$).`}</P>
            </li>
            <li>
              <P>{String.raw`Decir que un cero inestable vuelve inestable al sistema: lo que decide es el signo de los polos.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/bode">Armar G(s) en forma de Bode</TryIt>
        <TryIt href="/notes/diagramas-de-bloques">Diagramas de bloques</TryIt>
      </NoteSection>
    </NotePage>
  );
}
