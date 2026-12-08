import type { DefenseQuestion } from "@/components/Defense";

const BODE = { href: "/notes/diagramas-de-bode", label: "Diagramas de Bode" };
const RF = {
  href: "/notes/respuesta-en-frecuencia",
  label: "Respuesta en frecuencia",
};

export const FRECUENCIA: DefenseQuestion[] = [
  {
    question:
      "¿Qué significa físicamente $G(j\\omega)$ y por qué se puede obtener haciendo $s\\to j\\omega$?",
    answer:
      "Es la relación entre la salida y la entrada en régimen permanente senoidal: $y_{ss}=U_0|G(j\\omega)|\\sin(\\omega t+\\angle G(j\\omega))$. El módulo es la amplificación y el argumento el desfase.",
    why: [
      "Se expande $Y(s)=G(s)U_0\\omega/(s^2+\\omega^2)$ en fracciones simples.",
      "Los polos de $G$ (estable) dan términos que se apagan; quedan los residuos en $s=\\pm j\\omega$: $U_0G(\\pm j\\omega)/(\\pm2j)$.",
      "La sustitución vale solo en régimen permanente senoidal y para sistemas estables.",
    ],
    source: "Apunte de cátedra",
    see: RF,
  },
  {
    question: "¿Qué es la forma de Bode de $G(s)$ y qué es $K_B$?",
    answer:
      "Es la expresión con cada factor normalizado a 1 en su término independiente. $K_B$ es la ganancia de Bode: el valor de $G(0)$ si no hay polos o ceros en el origen.",
    why: [
      "$(s+10)=10(1+s/10)$, y así con cada factor.",
      "Ejemplo: $G=\\dfrac{40(s+10)}{(s+20)(s+30)}$ tiene $K_B=40\\cdot10/(20\\cdot30)=2/3$.",
    ],
    source: "Apunte de cátedra",
    see: BODE,
  },
  {
    question:
      "¿Por qué el error máximo del diagrama asintótico de un polo o cero real es de 3 dB?",
    answer:
      "En la esquina $|1+j|=\\sqrt2$, es decir $10\\log2=3{,}01$ dB, mientras que la asíntota vale 0 dB. Con un factor doble es 6,02 dB.",
    why: [
      "Módulo de $1+s/\\omega_c$ en dB: $10\\log(1+\\omega^2/\\omega_c^2)$.",
      "En $\\omega=\\omega_c$ vale $10\\log2$; a una octava, 0,97 dB; a una década, 0,04 dB.",
      "Para el polo, el error es negativo (la curva queda abajo).",
    ],
    source: "Apunte de cátedra",
    see: BODE,
  },
  {
    question:
      "Trazá el diagrama asintótico de módulo y fase de $G(s)=40(s+10)/[(s+20)(s+30)]$ y calculá la ganancia en continua.",
    answer:
      "$G(0)=2/3$ (−3,52 dB). Pendientes: 0 dB/déc hasta 10 rad/s, +20 hasta 20, 0 hasta 30 y −20 dB/déc desde 30. La fase va de 0° hacia −90° para altas frecuencias.",
    why: [
      "Forma de Bode: $\\frac23(1+s/10)/[(1+s/20)(1+s/30)]$.",
      "Esquinas: cero en 10 (+20 dB/déc), polos en 20 y 30 (−20 cada uno).",
      "A alta frecuencia $G\\to40/s$: −20 dB/déc y −90°.",
      "Valores reales: −1,94 dB en 10 rad/s (fase 0°), −1,14 dB y −15,3° en 20 rad/s.",
    ],
    source: "Examen final",
    see: BODE,
  },
  {
    question:
      "R-C pasa-altos ($C$ en serie, salida sobre $R$) con $C=100$ nF y $R=1\\,\\text{k}\\Omega$: calculá $T(j\\omega)$, la frecuencia de corte y cómo graficar la salida ante una senoide de amplitud $V_p$.",
    answer:
      "$T=\\dfrac{j\\omega RC}{1+j\\omega RC}$, $\\omega_c=1/RC=10^4$ rad/s ($f_c=1{,}59$ kHz). En $\\omega_c$: $|T|=0{,}707$ y $+45^\\circ$; en $0{,}1\\omega_c$: $0{,}0995$ y $84{,}3^\\circ$; en $10\\omega_c$: $0{,}995$ y $5{,}7^\\circ$.",
    why: [
      "Divisor: $T=R/(R+1/(j\\omega C))$.",
      "Se evalúa $|T|$ y la fase a la frecuencia $f$ de la señal dada.",
      "La salida es una senoide de amplitud $|T|V_p$ y adelantada $\\angle T$ respecto de la entrada (desfase en tiempo: $\\Delta t=\\angle T/\\omega$).",
    ],
    source: "Final · dic.",
    see: RF,
  },
  {
    question:
      "Red: $V_i$, $R_1$ en serie, y luego $L$ y $C_1$ en paralelo a masa; la salida se toma a través de $R_2$ con salida abierta. Obtené $T(s)$, el máximo de $|T|$, las frecuencias de resonancia y de corte para $R_1=1\\,\\text{k}\\Omega$, $R_2=5\\,\\text{k}\\Omega$, $C_1=1\\,\\mu$F y $L=1\\,\\mu$H.",
    answer:
      "Con salida abierta $R_2$ no conduce corriente y no influye. $T=\\dfrac{sL}{R_1LCs^2+Ls+R_1}$, pasa-banda con $\\omega_0=10^6$ rad/s, $|T|_{max}=1$ en $\\omega_0$, $Q=1000$, $\\delta=5\\cdot10^{-4}$, ancho de banda 1000 rad/s (cortes en $0{,}9995\\cdot10^6$ y $1{,}0005\\cdot10^6$ rad/s).",
    why: [
      "$Z=\\dfrac{sL}{1+s^2LC}$ y $T=Z/(R_1+Z)$.",
      "Forma normalizada: $T=\\dfrac{1000\\,s}{s^2+1000\\,s+10^{12}}$.",
      "$Q=R_1\\sqrt{C/L}=1000$ y $BW=\\omega_0/Q$.",
      "Supuesto: salida abierta, por eso $R_2$ no aparece.",
    ],
    source: "Final · dic.",
    see: BODE,
  },
  {
    question:
      "¿Cuáles son las fórmulas de la resonancia de un par de polos complejos y cuándo valen?",
    answer:
      "$\\omega_r=\\omega_n\\sqrt{1-2\\delta^2}$ y $M_r=\\dfrac{1}{2\\delta\\sqrt{1-\\delta^2}}$, solo para $\\delta<0{,}707$. Para $\\delta\\ge0{,}707$ no hay pico.",
    why: [
      "Se minimiza $(1-u^2)^2+4\\delta^2u^2$ con $u=\\omega/\\omega_n$.",
      "Ejemplo: $\\delta=0{,}3536$ y $\\omega_n=\\sqrt2$: $M_r=1{,}512$ (3,59 dB) en $1{,}225$ rad/s.",
      "En $\\omega_n$ el módulo vale $1/(2\\delta)$.",
    ],
    source: "Apunte de cátedra",
    see: BODE,
  },
  {
    question:
      "¿En qué se diferencian el Bode de un cero de fase mínima y el de uno de fase no mínima?",
    answer:
      "Tienen el mismo diagrama de módulo; la fase es opuesta: $+\\arctan(\\omega/\\omega_c)$ para $1+s/\\omega_c$ y $-\\arctan(\\omega/\\omega_c)$ para $1-s/\\omega_c$.",
    why: [
      "El módulo $\\sqrt{1+\\omega^2/\\omega_c^2}$ no distingue el signo.",
      "Con $(s-c)$, $c>0$, el signo menos pasa a $K_B<0$ (+180° constante).",
      "Un cero y un polo simétricos forman un pasa-todo (módulo 0 dB).",
    ],
    source: "Apunte de cátedra",
    see: BODE,
  },
  {
    question:
      "Parcial 2, ítem 3: dado un diagrama de Bode asintótico, ¿cómo se obtiene $H(p)$, se arma el diagrama de fase y se propone $G(p)$ con un par de polos complejos?",
    answer:
      "Se leen las esquinas y los cambios de pendiente: −20 dB/déc = polo real, +20 = cero, −40 con pico = par complejo. El nivel inicial da $K_B$; $\\delta$ se elige de $M_r=1/(2\\delta\\sqrt{1-\\delta^2})$.",
    why: [
      "Pendiente inicial: integradores o derivadores en el origen.",
      "Fase: cada polo suma −90° (rampa de −45°/déc entre $\\omega/10$ y $10\\omega$); cada cero, +90°; el par complejo, −180° (−90° en $\\omega_n$).",
      "Para un pico dado: $\\delta^2=\\tfrac12(1-\\sqrt{1-1/M_r^2})$; $M_r=2$ da $\\delta=0{,}259$, $\\omega_r=\\omega_n\\sqrt{1-2\\delta^2}$.",
      "Con $\\delta\\ge0{,}707$ no se obtiene pico.",
    ],
    source: "Parcial 2 · 07/11/2025",
    see: BODE,
  },
  {
    question:
      "Hallá una $A(s)$ cuya respuesta tenga 100 dB en continua y polos a $f_1=10$ Hz y $f_2=1$ MHz.",
    answer:
      "$A(s)=\\dfrac{K}{(s+\\omega_1)(s+\\omega_2)}$ con $\\omega_1=2\\pi\\cdot10$, $\\omega_2=2\\pi\\cdot10^6$ y $K=10^5\\omega_1\\omega_2=4\\pi^2\\cdot10^{12}$. Pendientes: 0, −20 y −40 dB/déc.",
    why: [
      "$A(0)=K/(\\omega_1\\omega_2)=10^5$ (100 dB).",
      "Entre 10 Hz y 1 MHz hay 5 décadas: la asíntota de −20 dB/déc baja 100 dB y llega a 0 dB en 1 MHz.",
      "La solución no es única: con $(s-\\omega)$ el módulo es el mismo y los polos serían inestables.",
    ],
    source: "Apunte de cátedra",
    see: BODE,
  },
  {
    question:
      "Una onda cuadrada de amplitud 1 pasa por un RC pasa-bajos con la fundamental en $\\omega_c$. ¿Cuánto valen los primeros armónicos de salida?",
    answer:
      "La fundamental sale con 0,900 (de 1,273 de entrada) y −45°; el 3.º con 0,134 y −71,6°; el 5.º con 0,050 y −78,7°.",
    why: [
      "Entrada: $c_n=4/(\\pi n)$ con $n$ impar: 1,2732; 0,4244; 0,2546.",
      "$|G(jn\\omega_c)|=1/\\sqrt{1+n^2}$ y fase $-\\arctan n$.",
      "Superposición: la salida es la suma de las senoides atenuadas y desfasadas.",
    ],
    source: "Apunte de cátedra",
    see: RF,
  },
];
