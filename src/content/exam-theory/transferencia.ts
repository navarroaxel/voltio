import type { DefenseQuestion } from "@/components/Defense";

const FT = {
  href: "/notes/funcion-de-transferencia",
  label: "Función de transferencia",
};
const BL = {
  href: "/notes/diagramas-de-bloques",
  label: "Diagramas de bloques",
};

export const TRANSFERENCIA: DefenseQuestion[] = [
  {
    question:
      "¿Qué es la función de transferencia de un sistema lineal? ¿Qué condiciones se suponen y cuántas hay en un circuito?",
    answer:
      "Es $G(s)=Y(s)/U(s)$, el cociente de las transformadas de Laplace de la salida y la entrada, con condiciones iniciales nulas y sistema LTI. En un circuito hay cuatro: ganancia de tensión, ganancia de corriente, impedancia de transferencia y admitancia de transferencia.",
    why: [
      "Con condiciones iniciales cero, $Y(s)=G(s)U(s)$ para cualquier entrada.",
      "Entrada y salida pueden ser tensión o corriente: $V_o/V_i$, $I_o/I_i$, $V_o/I_i$, $I_o/V_i$.",
      "Es compleja: tiene módulo y fase.",
    ],
    source: "Apunte de cátedra",
    see: FT,
  },
  {
    question:
      "Una entrada $15\\,u(t)$ V produce la salida $v_o(t)=[10+30e^{-20t}-40e^{-30t}]u(t)$ V. Obtené $G(s)$, la ganancia en continua y los polos y ceros.",
    answer:
      "$G(s)=\\dfrac{40(s+10)}{(s+20)(s+30)}=\\dfrac23\\dfrac{1+s/10}{(1+s/20)(1+s/30)}$. Ganancia en continua $G(0)=2/3$ (−3,52 dB). Cero en −10 y polos en −20 y −30.",
    why: [
      "$V_o(s)=\\dfrac{10}{s}+\\dfrac{30}{s+20}-\\dfrac{40}{s+30}=\\dfrac{600(s+10)}{s(s+20)(s+30)}$.",
      "$V_i(s)=15/s$, entonces $G=V_o/V_i=\\dfrac{40(s+10)}{(s+20)(s+30)}$.",
      "Forma de Bode: $K_B=40\\cdot10/(20\\cdot30)=2/3$.",
      "Control: $v_o(\\infty)=15\\cdot G(0)=10$ V, igual al término constante.",
    ],
    source: "Examen final",
    see: FT,
  },
  {
    question:
      "¿Qué significa que los polos estén en el semiplano izquierdo? ¿Y los ceros?",
    answer:
      "Con todos los polos en $\\text{Re}(s)<0$ el sistema es estable: los modos $e^{pt}$ se apagan. Los ceros no cambian la estabilidad; un cero en el semiplano derecho solo hace al sistema de fase no mínima.",
    why: [
      "Cada polo $p$ aporta un término $e^{pt}$ a la respuesta.",
      "Polos imaginarios puros simples: oscilación sostenida. Polos a la derecha: respuesta creciente.",
      "Los ceros cambian el peso de los modos y la fase, no el signo de los exponentes.",
    ],
    source: "Apunte de cátedra",
    see: FT,
  },
  {
    question:
      "Para $G=\\omega_n^2/(s^2+2\\delta\\omega_n s+\\omega_n^2)$, ¿cómo se clasifica la respuesta según $\\delta$ y cuánto valen el sobrepico y el tiempo de pico?",
    answer:
      "$\\delta>1$ sobreamortiguado, $\\delta=1$ crítico, $0<\\delta<1$ subamortiguado, $\\delta=0$ oscilatorio. Para $0<\\delta<1$: $M_p=e^{-\\pi\\delta/\\sqrt{1-\\delta^2}}$ y $t_p=\\pi/(\\omega_n\\sqrt{1-\\delta^2})$.",
    why: [
      "Polos: $s=-\\delta\\omega_n\\pm\\omega_n\\sqrt{\\delta^2-1}$: reales si $\\delta\\ge1$, complejos si $\\delta<1$.",
      "Con $\\delta=0{,}5$ el sobrepico es 16,3 %; con $\\delta=0{,}3$, 37,2 %.",
      "Asentamiento al 2 %: $t_s\\approx4/(\\delta\\omega_n)$.",
    ],
    source: "Apunte de cátedra",
    see: FT,
  },
  {
    question:
      "Obtené $G(s)=V_C/V_i$ de un RLC serie y calculá $\\omega_n$ y $\\delta$ para $L=1$ mH, $C=1\\,\\mu$F y $R=20\\,\\Omega$.",
    answer:
      "$G=\\dfrac{1}{LCs^2+RCs+1}$, $\\omega_n=1/\\sqrt{LC}=31\\,623$ rad/s y $\\delta=\\frac R2\\sqrt{C/L}=0{,}316$ (subamortiguado, sobrepico 35,1 %).",
    why: [
      "Divisor de impedancias: $\\dfrac{1/(sC)}{R+sL+1/(sC)}$.",
      "Se identifica con la forma estándar: $\\omega_n^2=1/(LC)$ y $2\\delta/\\omega_n=RC$.",
    ],
    source: "Apunte de cátedra",
    see: FT,
  },
  {
    question:
      "¿Cuál es la diferencia entre un sistema de fase mínima y uno de fase no mínima? ¿Qué es un pasa-todo?",
    answer:
      "En fase no mínima hay algún cero en el semiplano derecho: el módulo es el mismo que el del sistema con el cero reflejado, pero hay más retraso de fase y la respuesta temporal arranca en sentido contrario. Un pasa-todo, como $(1-s)/(1+s)$, tiene módulo 1 y solo cambia la fase.",
    why: [
      "$1-s/\\omega_c$ tiene el mismo módulo que $1+s/\\omega_c$ y fase opuesta.",
      "Pasa-todo: $y(t)=1-2e^{-t}$ para el escalón, vale −1 en $t=0^+$.",
    ],
    source: "Apunte de cátedra",
    see: FT,
  },
  {
    question:
      "Dadas dos reglas del álgebra de bloques: ¿cómo se reemplaza un lazo de realimentación y cómo se corre un punto de ramificación a través de un bloque?",
    answer:
      "Lazo: $T=G/(1\\pm GH)$ (signo + en el denominador si la realimentación es negativa). Punto de ramificación que pasa de antes a después de $G$: la rama que sigue llevando la señal original necesita $1/G$ (hacia atrás, $G$).",
    why: [
      "Con $E=U\\mp HY$ e $Y=GE$ resulta $Y(1\\pm GH)=GU$.",
      "El sumador que pasa de antes a después de $G$ obliga a que la otra entrada atraviese $G$ (hacia atrás, $1/G$).",
      "Al mover un punto, la señal que sigue en la rama modificada tiene que ser la misma que antes.",
    ],
    source: "Apunte de cátedra",
    see: BL,
  },
  {
    question:
      "Reducí un diagrama con un lazo interior $G_2$–$H_2$ positivo, una rama directa en paralelo y una realimentación principal con $G_3$–$H_3$ positivo, y escribí el orden de reducción.",
    answer:
      "$T=\\dfrac{G_1(1-G_2H_2+G_2)(1-G_3H_3)}{(1-G_2H_2)(1-G_3H_3)+G_1G_3(1-G_2H_2+G_2)}$. Orden: lazos interiores, series y paralelos, lazo principal.",
    why: [
      "Lazo interior: $G_2/(1-G_2H_2)$; con la rama directa en paralelo: $1+G_2/(1-G_2H_2)$.",
      "Camino directo: $G_1(1-G_2H_2+G_2)/(1-G_2H_2)$. Retorno: $G_3/(1-G_3H_3)$.",
      "Lazo principal negativo: $T=G/(1+GH)$, y se simplifica $(1-G_2H_2)$.",
      "Se verifica numéricamente resolviendo las ecuaciones de nodos del diagrama.",
    ],
    source: "Apunte de cátedra",
    see: BL,
  },
  {
    question:
      "Dibujá el diagrama de bloques de un RC serie (salida en C) y reducilo. ¿Cuántos integradores tiene el diagrama mínimo de un RLC?",
    answer:
      "Sumador $u-v_C$, bloque $1/R$ (obtiene $i$), integrador $1/(Cs)$ (obtiene $v_C$) y realimentación unitaria: $T=1/(1+RCs)$. El RLC tiene dos integradores (uno por cada elemento que almacena energía).",
    why: [
      "$i=(u-v_C)/R$ y $v_C=\\frac1C\\int i\\,dt$.",
      "$G=\\dfrac{1}{RCs}$ y $T=G/(1+G)=\\dfrac{1}{1+RCs}$.",
      "En el RLC: $Ls\\,I=U-RI-V_C$, lazo interior $1/(Ls+R)$, y $T=1/(LCs^2+RCs+1)$.",
    ],
    source: "Apunte de cátedra",
    see: BL,
  },
];
