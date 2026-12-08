import type { DefenseQuestion } from "@/components/Defense";

export const SIMETRICAS: DefenseQuestion[] = [
  {
    question:
      "Enunciá el teorema de Fortescue y explicá por qué se puede aplicar.",
    answer:
      "Un sistema trifásico asimétrico se reemplaza por tres sistemas trifásicos simétricos y equilibrados: uno de secuencia directa, uno de secuencia inversa y uno homopolar. Se puede aplicar porque el sistema es lineal e invariante en el tiempo y vale la superposición.",
    why: [
      String.raw`Las impedancias (máquinas, transformadores, líneas, cargas en Y o en Δ) son constantes en el tiempo, así que las ecuaciones de la red son lineales.`,
      String.raw`Por superposición, la respuesta a las tensiones y corrientes desequilibradas es la suma de las respuestas a cada una de las tres ternas simétricas.`,
      String.raw`Con el operador $a=1\angle120^\circ$, las 9 incógnitas se reducen a 3 ($\underline I_{a0},\underline I_{a1},\underline I_{a2}$): $\underline I_a=\underline I_{a0}+\underline I_{a1}+\underline I_{a2}$, $\underline I_b=\underline I_{a0}+a^2\underline I_{a1}+a\underline I_{a2}$, $\underline I_c=\underline I_{a0}+a\underline I_{a1}+a^2\underline I_{a2}$.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/teorema-de-fortescue", label: "Teorema de Fortescue" },
  },
  {
    question:
      "¿Por qué una terna de tensiones de línea nunca tiene componente homopolar? ¿Y por qué una carga trifásica sin neutro (o en triángulo) tiene $\\underline I_{a0}=0$?",
    answer:
      "Porque la componente homopolar es un tercio de la suma de las tres magnitudes, y esa suma es cero en ambos casos.",
    why: [
      String.raw`$\underline U_{a0}=\tfrac13(\underline U_{ab}+\underline U_{bc}+\underline U_{ca})$ y las tensiones de línea suman cero por la segunda ley de Kirchhoff en el lazo cerrado de líneas.`,
      String.raw`$\underline I_{a0}=\tfrac13(\underline I_a+\underline I_b+\underline I_c)$ y, sin conductor de neutro (o en triángulo), la primera ley de Kirchhoff da $\underline I_a+\underline I_b+\underline I_c=0$.`,
      String.raw`Con neutro, esa suma es la corriente del neutro: $\underline I_n=3\underline I_{a0}$.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/teorema-de-fortescue", label: "Teorema de Fortescue" },
  },
  {
    question:
      "Deducí las impedancias de secuencia de una carga en estrella desequilibrada $\\underline Z_a,\\underline Z_b,\\underline Z_c$ y las ecuaciones que relacionan las componentes de tensión y de corriente.",
    answer:
      "$\\underline Z_{a0}=\\tfrac13(\\underline Z_a+\\underline Z_b+\\underline Z_c)$, $\\underline Z_{a1}=\\tfrac13(\\underline Z_a+a\\underline Z_b+a^2\\underline Z_c)$, $\\underline Z_{a2}=\\tfrac13(\\underline Z_a+a^2\\underline Z_b+a\\underline Z_c)$, con $\\underline U_{a0}=\\underline I_{a0}\\underline Z_{a0}+\\underline I_{a1}\\underline Z_{a2}+\\underline I_{a2}\\underline Z_{a1}$ y las análogas.",
    why: [
      String.raw`Se parte de $\underline U_k=\underline I_k\underline Z_k$ y de $\underline U_{a0}=\tfrac13(\underline I_a\underline Z_a+\underline I_b\underline Z_b+\underline I_c\underline Z_c)$, $\underline U_{a1}=\tfrac13(\underline I_a\underline Z_a+a\underline I_b\underline Z_b+a^2\underline I_c\underline Z_c)$, etc.`,
      String.raw`Se reemplaza cada corriente de fase por su desarrollo en secuencias y se usa $a^3=1$, $1+a+a^2=0$. Los coeficientes de cada $\underline I_{ak}$ son esas combinaciones de las impedancias.`,
      String.raw`Con una carga equilibrada $\underline Z_{a1}=\underline Z_{a2}=0$ y $\underline Z_{a0}=\underline Z$: las secuencias se desacoplan. Si la carga es desequilibrada, $\underline Z_{a1}$ y $\underline Z_{a2}$ acoplan las secuencias.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/redes-de-secuencia", label: "Redes de secuencia" },
  },
  {
    question:
      "Deducí la potencia trifásica en componentes simétricas y explicá qué significa el resultado.",
    answer:
      "$S=3\\,(\\underline U_{a0}\\underline I_{a0}^*+\\underline U_{a1}\\underline I_{a1}^*+\\underline U_{a2}\\underline I_{a2}^*)$: sólo se multiplican tensión y corriente de la misma secuencia, y el factor 3 representa a las tres fases.",
    why: [
      String.raw`$S=[\underline U]_{abc}^T[\underline I]_{abc}^*$ con $[\underline U]_{abc}=[A][\underline U]_{012}$ e $[\underline I]_{abc}=[A][\underline I]_{012}$.`,
      String.raw`$S=[\underline U]_{012}^T[A]^T[A]^*[\underline I]_{012}^*$ y $[A]^T[A]^*=3[I]$ (diagonal).`,
      String.raw`Entonces no hay términos cruzados entre secuencias: se puede analizar la potencia de una sola fase por secuencia, como en un circuito equilibrado.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/teorema-de-fortescue", label: "Teorema de Fortescue" },
  },
  {
    question:
      "¿Cómo es el circuito equivalente de secuencia cero de un transformador trifásico según su conexión (Yg–Yg, Yg–Y, Yg–Δ, Y–Δ, Δ–Δ)? ¿Dónde aparece la impedancia de neutro?",
    answer:
      "Yg–Yg: $Z_0$ une los dos lados. Yg–Y, Yg–Δ: $Z_0$ sólo del lado del neutro aterrado (en Yg–Δ conectada a tierra, el otro lado abierto). Y–Δ con neutro aislado y Δ–Δ: abierto de ambos lados. Un neutro aterrado por $Z_n$ aparece como $3Z_n$ en serie en el camino de $I_0$.",
    why: [
      String.raw`Se desprecia la rama de magnetización, así que tiene que haber balance exacto de fmm entre primario y secundario: la $\underline I_0$ sólo puede circular si en ambos lados hay camino para ella.`,
      String.raw`Yg–Yg: con los dos neutros aterrados la $\underline I_0$ circula por los dos arrollamientos. Yg–Y con el secundario aislado: $\underline I_0=0$ en el secundario y por equilibrio de fmm también en el primario. Yg–Δ: la fmm se equilibra con una $\underline I_0$ que circula dentro del triángulo y no sale; el primario ve $\underline Z_0$ a tierra. Y–Δ con neutro aislado: no entra $\underline I_0$. Δ–Δ: queda confinada en los triángulos.`,
      String.raw`Con neutro aterrado por $\underline Z_n$ circula $\underline I_n=3\underline I_0$, por eso en la red monofásica aparece $3\underline Z_n$.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/redes-de-secuencia", label: "Redes de secuencia" },
  },
  {
    question:
      "¿Por qué en un motor asincrónico $Z_1>Z_2$, mientras que en transformadores y líneas $Z_1=Z_2$?",
    answer:
      "En el motor el campo de secuencia inversa gira contra el rotor y absorbe más corriente (próxima al doble); en los elementos estáticos la impedancia no depende del orden de las fases.",
    why: [
      String.raw`En la máquina rotante, la secuencia de las corrientes fija el sentido del campo. Con secuencia directa el campo gira con el rotor; con secuencia inversa gira en sentido contrario y la corriente absorbida es mayor, así que $\underline Z_2<\underline Z_1$.`,
      String.raw`Un transformador o una línea son estáticos: la oposición a la corriente (reactancia de dispersión, parámetros de la línea) no depende de en qué orden se suceden las fases, entonces $\underline Z_1=\underline Z_2$. La homopolar es distinta porque la suma de las corrientes no es cero y se cierra por tierra o por hilos de guardia.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/redes-de-secuencia", label: "Redes de secuencia" },
  },
  {
    question:
      "Falla bifásica aislada de tierra entre las fases $b$ y $c$, con impedancia de falla $Z_f$. ¿Cómo se conectan las redes de secuencia y cuánto vale la corriente de falla?",
    answer:
      "Las redes directa e inversa quedan en serie con $Z_f$ y no interviene la homopolar: $\\underline I_{a1}=-\\underline I_{a2}=\\underline E_a/(Z_1+Z_2+Z_f)$ y $|\\underline I_f|=\\sqrt3\\,|\\underline E_a|/|Z_1+Z_2+Z_f|$.",
    why: [
      String.raw`Condiciones: $\underline I_a=0$, $\underline I_b=-\underline I_c=\underline I_f$, $\underline U_b-\underline U_c=\underline I_f\underline Z_f$.`,
      String.raw`$\underline I_{a0}=\tfrac13(\underline I_b+\underline I_c)=0$ y $\underline I_{a1}=\tfrac13(a-a^2)\underline I_b=-\underline I_{a2}$.`,
      String.raw`$\underline U_b-\underline U_c=(a^2-a)(\underline U_{a1}-\underline U_{a2})=(a^2-a)\underline I_{a1}\underline Z_f$, o sea $\underline U_{a1}-\underline U_{a2}=\underline I_{a1}\underline Z_f$. Con $\underline U_{a1}=\underline E_a-\underline I_{a1}\underline Z_1$ y $\underline U_{a2}=-\underline I_{a2}\underline Z_2=\underline I_{a1}\underline Z_2$ resulta $\underline I_{a1}=\underline E_a/(\underline Z_1+\underline Z_2+\underline Z_f)$.`,
      String.raw`$\underline I_f=\underline I_b=(a^2-a)\underline I_{a1}$ y $|a^2-a|=\sqrt3$.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/fallas-asimetricas", label: "Fallas asimétricas" },
  },
  {
    question:
      "Falla monofásica a tierra en la fase $a$ de un generador con el neutro a tierra por $Z_n$. Obtené la corriente de falla y decí cómo se conectan las redes.",
    answer:
      "Las tres redes en serie: $\\underline I_{a0}=\\underline I_{a1}=\\underline I_{a2}=\\underline E_a/(Z_1+Z_2+Z_{g0}+3Z_n)$ y $\\underline I_f=3\\underline I_{a0}$. Con impedancia de falla $Z_f$ a tierra se suma $3Z_f$.",
    why: [
      String.raw`Condiciones: $\underline U_a=0$, $\underline I_b=\underline I_c=0$, $\underline I_a=\underline I_f$. Entonces $\underline I_{a0}=\underline I_{a1}=\underline I_{a2}=\underline I_f/3$.`,
      String.raw`$\underline U_a=\underline U_{a0}+\underline U_{a1}+\underline U_{a2}=0$ con $\underline U_{a1}=\underline E_a-\underline I_{a1}\underline Z_1$, $\underline U_{a2}=-\underline I_{a2}\underline Z_2$, $\underline U_{a0}=-\underline I_{a0}(\underline Z_{g0}+3\underline Z_n)$: sumando y despejando sale $\underline I_{a1}$.`,
      String.raw`La impedancia de neutro sólo aparece en la red homopolar y multiplicada por 3; en las redes directa e inversa no circula corriente por $\underline Z_n$.`,
    ],
    source: "Apunte de cátedra",
    see: { href: "/notes/fallas-asimetricas", label: "Fallas asimétricas" },
  },
  {
    question:
      "Un generador equilibrado de secuencia directa con $\\underline V_{an}=100\\angle0^\\circ$ V alimenta una carga en estrella desequilibrada $Z_A=10-j5\\ \\Omega$, $Z_B=8+j5\\ \\Omega$, $Z_C=12\\ \\Omega$. Cada conductor de línea tiene $2\\ \\Omega$ y el conductor de neutro también $2\\ \\Omega$. Calculá las corrientes de línea y la de neutro, por análisis nodal y por componentes simétricas.",
    answer:
      "$I_a=8{,}13\\angle19{,}5^\\circ$ A, $I_b=9{,}17\\angle{-142{,}3}^\\circ$ A, $I_c=6{,}59\\angle118{,}8^\\circ$ A, $I_n=3{,}99\\angle133{,}8^\\circ$ A; los dos métodos dan lo mismo.",
    why: [
      String.raw`Nodal: con $Y_k=1/(Z_k+2)$ y $Y_n=1/2$, $\underline U_{o'o}=\dfrac{\sum\underline E_kY_k}{\sum Y_k+Y_n}=7{,}98\angle133{,}8^\circ$ V; $\underline I_k=(\underline E_k-\underline U_{o'o})Y_k$ da los valores de la respuesta, y $\underline I_n=\underline U_{o'o}/Z_n$.`,
      String.raw`Secuencias: $\underline Z_{a0}=\tfrac13(Z_A+Z_B+Z_C)=10$ Ω; $\underline Z_{a1}=\tfrac13(Z_A+aZ_B+a^2Z_C)=3{,}929\angle{-111{,}6^\circ}$ Ω; $\underline Z_{a2}=\tfrac13(Z_A+a^2Z_B+aZ_C)=1{,}973\angle{-43{,}0^\circ}$ Ω.`,
      String.raw`Sistema con $\underline E_{a0}=\underline E_{a2}=0$, $\underline E_{a1}=100$ V: $0=\underline I_{a0}(\underline Z_{a0}+2+3\cdot2)+\underline I_{a1}\underline Z_{a2}+\underline I_{a2}\underline Z_{a1}$; $100=\underline I_{a0}\underline Z_{a1}+\underline I_{a1}(\underline Z_{a0}+2)+\underline I_{a2}\underline Z_{a2}$; $0=\underline I_{a0}\underline Z_{a2}+\underline I_{a1}\underline Z_{a1}+\underline I_{a2}(\underline Z_{a0}+2)$. Resulta $\underline I_{a0}=1{,}330\angle133{,}8^\circ$, $\underline I_{a1}=7{,}585\angle{-2{,}3^\circ}$, $\underline I_{a2}=2{,}287\angle63{,}9^\circ$ A.`,
      String.raw`Las corrientes de línea salen de $\underline I_a=\underline I_{a0}+\underline I_{a1}+\underline I_{a2}$, $\underline I_b=\underline I_{a0}+a^2\underline I_{a1}+a\underline I_{a2}$, $\underline I_c=\underline I_{a0}+a\underline I_{a1}+a^2\underline I_{a2}$, y $\underline I_n=3\underline I_{a0}$.`,
    ],
    source: "Final · 29/07/2024",
    see: { href: "/notes/redes-de-secuencia", label: "Redes de secuencia" },
  },
  {
    question:
      "Un motor trifásico sin neutro se alimenta con tensiones de línea $|U_{AB}|=|U_{CA}|=365$ V y $|U_{BC}|=312$ V, secuencia de fases ABC. Sus impedancias de secuencia son $Z_1=3{,}6+j3{,}6\\ \\Omega$ y $Z_2=0{,}15+j0{,}5\\ \\Omega$. Calculá las corrientes de línea.",
    answer:
      "$|I_A|=75{,}1$ A, $|I_B|=21{,}2$ A, $|I_C|=54{,}0$ A (con ABC directa). Si la secuencia fuera inversa (ACB), las tres corrientes serían de unos 380 A.",
    why: [
      String.raw`Triángulo de tensiones con $U_{AB}$ de referencia ($365\angle0^\circ$): por ley de los cosenos, $\cos\theta=-312/(2\cdot365)$, $\theta=115{,}30^\circ$. Con secuencia directa $U_{BC}=312\angle{-115{,}30^\circ}$ y $U_{CA}=365\angle129{,}40^\circ$.`,
      String.raw`Componentes de la terna de línea (sin homopolar): $\underline U_{AB1}=346{,}5\angle4{,}70^\circ$ V y $\underline U_{AB2}=34{,}5\angle{-55{,}30^\circ}$ V.`,
      String.raw`Pasaje a fase: $\underline V_{an1}=\underline U_{AB1}/(\sqrt3\angle30^\circ)=200{,}1\angle{-25{,}30^\circ}$ V y $\underline V_{an2}=\underline U_{AB2}/(\sqrt3\angle{-30^\circ})=19{,}9\angle{-25{,}30^\circ}$ V.`,
      String.raw`$\underline I_{a1}=\underline V_{an1}/Z_1=39{,}3\angle{-70{,}3^\circ}$ A, $\underline I_{a2}=\underline V_{an2}/Z_2=38{,}2\angle{-98{,}6^\circ}$ A, $\underline I_{a0}=0$ (sin neutro).`,
      String.raw`Recomposición: $\underline I_A=\underline I_{a1}+\underline I_{a2}$ ($75{,}1$ A), $\underline I_B=a^2\underline I_{a1}+a\underline I_{a2}$ ($21{,}2$ A), $\underline I_C=a\underline I_{a1}+a^2\underline I_{a2}$ ($54{,}0$ A). La secuencia de fases cambia el resultado: con ACB la tensión sería casi toda de inversa y, al ser $Z_2$ tan chica, resultan unos 387, 380 y 383 A. El enunciado hay que leerlo con la secuencia indicada.`,
    ],
    source: "Recuperatorio 1.º parcial · 06/12/2024",
    see: { href: "/notes/teorema-de-fortescue", label: "Teorema de Fortescue" },
  },
  {
    question:
      "Detector de secuencia de fases: un generador trifásico equilibrado de 220 V de línea alimenta una estrella sin neutro con una lámpara de unos $100\\ \\Omega$ en cada una de dos ramas (la lámpara prende bien por encima de 100 V) y una impedancia $Z=10+j80\\ \\Omega$ en la tercera. Se conecta a los bornes 1, 2, 3 del generador en el orden 1-2-3 y en el 2-1-3. Mostrá que, en cada caso, prende una sola lámpara. (Supuesto: lámpara A en el borne 1, lámpara B en el 2, $Z$ en el 3.)",
    answer:
      "En el orden 1-2-3 prende sólo la lámpara B ($\\approx194{,}8$ V, la A tiene $66{,}4$ V); en el 2-1-3 prende sólo la A. La tensión sobre $Z$ es $153{,}6$ V en ambos.",
    why: [
      String.raw`Estrella sin neutro: $\underline U_{o'o}=\dfrac{\sum\underline E_kY_k}{\sum Y_k}$ con $Y_A=Y_B=1/100$ y $Y_C=1/Z$, y las tensiones sobre cada rama son $\underline E_k-\underline U_{o'o}$. Con $E=220/\sqrt3=127{,}0$ V y los bornes 1-2-3 en secuencia directa:`,
      String.raw`$|\underline U_A|=66{,}4$ V (apagada), $|\underline U_B|=194{,}8$ V (prende), $|\underline U_Z|=153{,}6$ V.`,
      String.raw`Al intercambiar dos bornes (2-1-3) la secuencia pasa a ser inversa y las tensiones de las lámparas se intercambian: $|\underline U_A|=194{,}8$ V y $|\underline U_B|=66{,}4$ V. Por eso, según qué lámpara prende, se sabe la secuencia de las fases.`,
      String.raw`Lo que importa es el desplazamiento del centro de estrella: según la posición de las lámparas respecto de la fase con $Z$, una queda con más y la otra con menos tensión. Si en el dibujo las posiciones fueran otras, el resultado se invierte.`,
    ],
    source: "Parcial 1 · 09/08/2024",
    see: { href: "/notes/redes-de-secuencia", label: "Redes de secuencia" },
  },
];
