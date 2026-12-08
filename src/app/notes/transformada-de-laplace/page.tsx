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
  InverseFigure,
  PoleModesFigure,
} from "@/components/diagrams/LaplaceFigures";

export const metadata: Metadata = {
  title: "Transformada de Laplace y su inversa",
  description:
    "Definición, propiedades, tabla de pares y antitransformada por fracciones parciales con polos simples, complejos y múltiples.",
};

export default function Page() {
  return (
    <NotePage
      title="Transformada de Laplace y su inversa"
      intro="La herramienta que convierte ecuaciones diferenciales en ecuaciones algebraicas, con las condiciones iniciales ya incluidas. Definición, propiedades, pares útiles y cómo volver al tiempo."
    >
      <NoteSection title="1 · Para qué sirve">
        <P>{String.raw`En el dominio del tiempo hay que plantear la ecuación diferencial, hallar la natural y la forzada y calcular las constantes con las condiciones iniciales. Con Laplace derivar es multiplicar por $s$ (y restar la condición inicial), integrar es dividir por $s$, y el resultado es una ecuación algebraica cuya solución es la respuesta total, natural más forzada, en un solo paso.`}</P>
      </NoteSection>

      <NoteSection title="2 · Definición y propiedades">
        <Eq
          tex="F(s)=\mathcal{L}\{f(t)\}=\int_{0}^{\infty}f(t)\,e^{-st}\,dt\qquad s=\sigma+j\omega"
          n="1"
        />
        <P>{String.raw`Se toma desde $0^-$, de modo que los impulsos en el origen entran en la integral. Por ejemplo $\mathcal{L}\{e^{-at}\}=\int_0^\infty e^{-(s+a)t}dt=\dfrac{1}{s+a}$. La propiedad clave se obtiene integrando por partes:`}</P>
        <Eq
          tex="\mathcal{L}\{f'(t)\}=\int_0^\infty f'e^{-st}dt=\big[fe^{-st}\big]_0^\infty+s\int_0^\infty fe^{-st}dt=sF(s)-f(0)"
          n="2"
        />
        <LaplaceTable
          head={["Propiedad", "Dominio del tiempo", "Dominio $s$"]}
          rows={[
            ["Linealidad", "$af_1+bf_2$", "$aF_1+bF_2$"],
            ["Derivada primera", "$f'(t)$", "$sF(s)-f(0)$"],
            ["Derivada segunda", "$f''(t)$", "$s^2F(s)-sf(0)-f'(0)$"],
            ["Integral", "$\\int_0^tf\\,d\\tau$", "$F(s)/s$"],
            [
              "Desplazamiento en el tiempo",
              "$f(t-T)\\,u(t-T)$",
              "$e^{-sT}F(s)$",
            ],
            ["Desplazamiento en frecuencia", "$e^{-at}f(t)$", "$F(s+a)$"],
            ["Cambio de escala", "$f(at)$", "$\\frac1aF(s/a)$"],
            ["Multiplicación por $t$", "$t\\,f(t)$", "$-dF/ds$"],
            ["Convolución", "$f_1*f_2$", "$F_1(s)\\,F_2(s)$"],
            ["Valor inicial", "$f(0^+)$", "$\\lim_{s\\to\\infty}sF(s)$"],
            ["Valor final", "$f(\\infty)$", "$\\lim_{s\\to0}sF(s)$"],
          ]}
          caption="El teorema del valor final vale solo si $sF(s)$ no tiene polos en el semiplano derecho ni sobre el eje imaginario (el origen se cancela con $s$). El del valor inicial pide $F(s)$ propia."
        />
      </NoteSection>

      <NoteSection title="3 · Tabla de pares">
        <LaplaceTable
          head={["$f(t)$, $t>0$", "$F(s)$"]}
          rows={[
            ["$\\delta(t)$", "$1$"],
            ["$u(t)$", "$1/s$"],
            ["$t$", "$1/s^2$"],
            ["$t^n$", "$n!/s^{n+1}$"],
            ["$e^{-at}$", "$1/(s+a)$"],
            ["$1-e^{-at}$", "$a/[s(s+a)]$"],
            ["$t\\,e^{-at}$", "$1/(s+a)^2$"],
            ["$\\dfrac{t^{n}}{n!}e^{-at}$", "$1/(s+a)^{n+1}$"],
            ["$\\sin\\omega t$", "$\\omega/(s^2+\\omega^2)$"],
            ["$\\cos\\omega t$", "$s/(s^2+\\omega^2)$"],
            ["$e^{-at}\\sin\\omega t$", "$\\omega/[(s+a)^2+\\omega^2]$"],
            ["$e^{-at}\\cos\\omega t$", "$(s+a)/[(s+a)^2+\\omega^2]$"],
          ]}
        />
      </NoteSection>

      <NoteSection title="4 · Antitransformada por fracciones parciales">
        <P>{String.raw`Una $F(s)=N(s)/D(s)$ racional tiene ceros (raíces de $N$) y polos (raíces de $D$). Pasos: (1) si el grado de $N$ es mayor o igual al de $D$, hacer la división; el cociente da impulsos y derivadas de impulso; (2) factorizar $D$; (3) descomponer el resto propio; (4) antitransformar término a término con la tabla.`}</P>
        <P>{String.raw`Polo simple real $p_i$: el término es $\dfrac{A_i}{s-p_i}$ con $A_i=(s-p_i)F(s)\big|_{s=p_i}$ y aporta $A_ie^{p_it}$.`}</P>
        <Callout title="Ejemplo con polos reales simples">
          <P>{String.raw`$F(s)=\dfrac{s+10}{s(s+20)(s+30)}$. Los residuos son $A_0=10/600=\tfrac1{60}$, $A_{-20}=\dfrac{-10}{(-20)(10)}=\tfrac1{20}$ y $A_{-30}=\dfrac{-20}{(-30)(-10)}=-\tfrac1{15}$:`}</P>
          <Eq tex="f(t)=\tfrac1{60}+\tfrac1{20}e^{-20t}-\tfrac1{15}e^{-30t}" />
          <InverseFigure num={[1, 10]} den={[1, 50, 600, 0]} tMax={0.15} />
          <P>{String.raw`Control con el valor final: $\lim sF=10/600=1/60$. Y con el inicial: $f(0)=\tfrac1{60}+\tfrac1{20}-\tfrac1{15}=0$, que coincide con que $F$ tiene grado relativo 2.`}</P>
        </Callout>
        <P>{String.raw`Polos complejos conjugados $p=-\sigma\pm j\omega$: se completa el cuadrado y se usan los pares seno y coseno amortiguados, o se calcula el residuo complejo $A$ de un polo y el par conjugado aporta $2|A|e^{-\sigma t}\cos(\omega t+\arg A)$.`}</P>
        <Callout title="Ejemplo con polos complejos">
          <P>{String.raw`$F(s)=\dfrac{100}{s(s^2+4s+100)}$, con $s^2+4s+100=(s+2)^2+96$. Resulta $F=\dfrac1s-\dfrac{s+4}{(s+2)^2+96}$ y`}</P>
          <Eq tex="f(t)=1-1{,}021\,e^{-2t}\cos(9{,}798\,t-11{,}54^\circ)" />
        </Callout>
        <P>{String.raw`Polo múltiple de orden $m$ en $p$: aparecen $m$ términos $\dfrac{A_k}{(s-p)^k}$ con $A_k=\dfrac{1}{(m-k)!}\dfrac{d^{m-k}}{ds^{m-k}}\big[(s-p)^mF(s)\big]_{s=p}$, y cada uno aporta $A_k\dfrac{t^{k-1}}{(k-1)!}e^{pt}$.`}</P>
        <Callout title="Ejemplo con polo doble">
          <P>{String.raw`$F(s)=\dfrac{s+3}{(s+1)^2(s+2)}=\dfrac{-1}{s+1}+\dfrac{2}{(s+1)^2}+\dfrac{1}{s+2}$, y $f(t)=-e^{-t}+2te^{-t}+e^{-2t}$.`}</P>
        </Callout>
        <Callout title="Fracción impropia">
          <P>{String.raw`$\dfrac{s^2+3s+3}{s^2+3s+2}=1+\dfrac{1}{(s+1)(s+2)}$, entonces $f(t)=\delta(t)+e^{-t}-e^{-2t}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="5 · Polos, ceros y estabilidad">
        <P>{String.raw`Cada polo aporta un modo a $f(t)$. Los polos en el semiplano izquierdo dan modos que se extinguen; en el derecho, modos que crecen; sobre el eje imaginario, oscilaciones sostenidas. Los ceros cambian los residuos, no los modos.`}</P>
        <PoleModesFigure />
        <Callout title="Trampas con el valor final">
          <P>{String.raw`Para $F(s)=\dfrac{1}{s^2+9}$ el límite $\lim_{s\to0}sF(s)=0$, pero $f(t)=\tfrac13\sin3t$ no tiene límite: los polos $\pm j3$ están sobre el eje. Antes de aplicar el teorema hay que revisar que todos los polos de $sF(s)$ estén en el semiplano izquierdo.`}</P>
          <P>{String.raw`Otro error frecuente: no hacer la división en una fracción impropia, o dejar un polo doble con un solo término.`}</P>
        </Callout>
        <TryIt href="/simulators/laplace-inversa">
          Antitransformada por fracciones parciales
        </TryIt>
        <TryIt href="/notes/circuitos-en-el-dominio-s">
          Siguiente: circuitos en el dominio s
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
