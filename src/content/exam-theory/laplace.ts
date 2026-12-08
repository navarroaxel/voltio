import type { DefenseQuestion } from "@/components/Defense";

const LAP = {
  href: "/notes/transformada-de-laplace",
  label: "Apunte de la transformada de Laplace",
};
const CIR = {
  href: "/notes/circuitos-en-el-dominio-s",
  label: "Apunte de circuitos en el dominio s",
};

/** Theory points of the Laplace-transform topic. */
export const LAPLACE: DefenseQuestion[] = [
  {
    question:
      "¿Por qué la transformada de Laplace da directamente la respuesta total de un circuito?",
    answer: String.raw`Porque la propiedad de la derivada incluye las condiciones iniciales ($sF-f(0)$), de modo que la solución de la ecuación algebraica ya es natural más forzada.`,
    why: [
      String.raw`$\mathcal L\{f'\}=sF(s)-f(0)$ y $\mathcal L\{f''\}=s^2F-sf(0)-f'(0)$.`,
      String.raw`Al transformar la ecuación diferencial las condiciones iniciales aparecen en el segundo miembro.`,
      String.raw`Los polos de $F(s)$ que vienen del circuito dan la natural; los de la fuente, la forzada.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
  {
    question:
      "Modelos de $L$ y de $C$ con condiciones iniciales en el dominio $s$.",
    answer: String.raw`Inductor: $V=sLI-L\,i(0)$ (impedancia $sL$ en serie con una fuente $L\,i(0)$, o $sL$ en paralelo con una de corriente $i(0)/s$). Capacitor: $V=I/(sC)+v(0)/s$ ($1/sC$ en serie con $v(0)/s$, o $sC$ en paralelo con $C\,v(0)$).`,
    why: [
      String.raw`Se transforma $v=L\,di/dt$ y $i=C\,dv/dt$ con la propiedad de la derivada.`,
      String.raw`Thévenin y Norton son equivalentes: $L\,i(0)/(sL)=i(0)/s$.`,
      String.raw`Con energía inicial nula quedan solo las impedancias $sL$ y $1/sC$.`,
    ],
    source: "Apunte de cátedra",
    see: CIR,
  },
  {
    question: "Antitransformar $F(s)=\\dfrac{s+10}{s(s+20)(s+30)}$.",
    answer: String.raw`$f(t)=\tfrac1{60}+\tfrac1{20}e^{-20t}-\tfrac1{15}e^{-30t}$.`,
    why: [
      String.raw`Polos simples en $0$, $-20$, $-30$; $A_p=(s-p)F(s)|_p$.`,
      String.raw`$A_0=10/600=1/60$; $A_{-20}=(-10)/((-20)(10))=1/20$; $A_{-30}=(-20)/((-30)(-10))=-1/15$.`,
      String.raw`Control: $f(0)=0$ (grado relativo 2) y $f(\infty)=1/60=\lim sF$.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
  {
    question: "¿Cómo se antitransforma con polos complejos conjugados?",
    answer: String.raw`Se calcula el residuo complejo $A$ de uno de los polos $-\sigma+j\omega$; el par aporta $2|A|e^{-\sigma t}\cos(\omega t+\arg A)$. O se completa el cuadrado y se usan los pares de seno y coseno amortiguados.`,
    why: [
      String.raw`Ejemplo: $\dfrac{100}{s(s^2+4s+100)}=\dfrac1s-\dfrac{s+4}{(s+2)^2+96}$.`,
      String.raw`Resultado: $1-1{,}021\,e^{-2t}\cos(9{,}798t-11{,}54^\circ)$.`,
      String.raw`Los polos son conjugados porque los coeficientes de $D(s)$ son reales.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
  {
    question: "Antitransformar $F(s)=\\dfrac{s+3}{(s+1)^2(s+2)}$ (polo doble).",
    answer: String.raw`$f(t)=-e^{-t}+2te^{-t}+e^{-2t}$.`,
    why: [
      String.raw`$F=\dfrac{A_1}{s+1}+\dfrac{A_2}{(s+1)^2}+\dfrac{C}{s+2}$.`,
      String.raw`$A_2=(s+3)/(s+2)|_{-1}=2$; $A_1=\dfrac{d}{ds}\dfrac{s+3}{s+2}\Big|_{-1}=-1$; $C=(s+3)/(s+1)^2|_{-2}=1$.`,
      String.raw`$\mathcal L^{-1}\{1/(s+1)^2\}=te^{-t}$.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
  {
    question: "Teorema del valor final: enunciado y cuándo no se puede usar.",
    answer: String.raw`$f(\infty)=\lim_{s\to0}sF(s)$, siempre que todos los polos de $sF(s)$ estén en el semiplano izquierdo. No vale con polos sobre el eje imaginario ni en el semiplano derecho.`,
    why: [
      String.raw`Ejemplo: $F=1/(s^2+9)$ da $\lim sF=0$, pero $f=\tfrac13\sin3t$ no converge.`,
      String.raw`Con un polo simple en el origen sí vale: es el valor de continua.`,
      String.raw`Es una buena verificación de un resultado, antes de antitransformar.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
  {
    question:
      "RLC serie con $R=40\\,\\Omega$, $L=0{,}1\\,H$, $C=10\\,\\mu F$, escalón de $50\\,V$, $i(0)=0{,}2\\,A$ y $u_C(0)=10\\,V$: hallar $I(s)$ y $i(t)$ con Laplace.",
    answer: String.raw`$I(s)=\dfrac{0{,}2s+400}{s^2+400s+10^6}$ e $i(t)=0{,}4183\,e^{-200t}\cos(979{,}8t-61{,}44^\circ)\,A$.`,
    why: [
      String.raw`Malla en $s$: $\dfrac{50}{s}=(R+sL+\tfrac1{sC})I-L\,i(0)+\dfrac{10}{s}$.`,
      String.raw`$I=\dfrac{40+0{,}02s}{0{,}1s^2+40s+10^5}$, polos $-200\pm j979{,}8$.`,
      String.raw`Control: $i(0^+)=\lim sI=0{,}2\,A$ e $i'(0^+)=(50-10-40\cdot0{,}2)/0{,}1=320\,A/s$.`,
    ],
    source: "Apunte de cátedra",
    see: CIR,
  },
  {
    question:
      "¿Qué pasa con la transformada de una fracción impropia, como $\\dfrac{s^2+3s+3}{s^2+3s+2}$?",
    answer: String.raw`Se divide: $1+\dfrac{1}{(s+1)(s+2)}$. El cociente constante da un impulso: $f(t)=\delta(t)+e^{-t}-e^{-2t}$.`,
    why: [
      String.raw`Grado de $N\ge$ grado de $D$: parte polinómica más fracción propia.`,
      String.raw`Un polinomio en $s$ de grado $n$ corresponde a derivadas de $\delta(t)$ de orden hasta $n$.`,
      String.raw`El teorema del valor inicial solo se aplica a $F$ propia.`,
    ],
    source: "Apunte de cátedra",
    see: LAP,
  },
];
