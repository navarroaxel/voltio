import type { DefenseQuestion } from "@/components/Defense";

const PARAMS = {
  href: "/notes/cuadripolos-parametros",
  label: "Apunte de parámetros de cuadripolos",
};
const EQUIV = {
  href: "/notes/cuadripolos-equivalentes-e-interconexion",
  label: "Apunte de equivalentes e interconexión",
};

/** Theory points and exercises asked in exams: two-ports. */
export const CUADRIPOLOS: DefenseQuestion[] = [
  {
    question: String.raw`Se mide un cuadripolo en régimen sinusoidal permanente, con $\omega=4000\ \mathrm{rad/s}$ (fasores en valor pico, las funciones son cosenos). Con el puerto 2 en vacío se aplica $v_1=150\cos(4000t)$ V, entra $i_1=25\cos(4000t-45^\circ)$ A y se mide $v_2=100\cos(4000t+15^\circ)$ V. Con el puerto 2 en cortocircuito se aplica $v_1=30\cos(4000t)$ V, entra $i_1=1{,}5\cos(4000t+30^\circ)$ A y por el puerto 2 entra $i_2=0{,}25\cos(4000t+150^\circ)$ A. Hallar los parámetros T (ABCD), con $V_1=AV_2-BI_2$ e $I_1=CV_2-DI_2$.`,
    answer: String.raw`$A=1{,}5\angle-15^\circ$, $B=120\angle30^\circ\ \Omega$, $C=0{,}25\angle-60^\circ$ S, $D=6\angle60^\circ$. Como $AD-BC=29{,}0\angle132{,}6^\circ\ne1$, no es recíproco.`,
    why: [
      String.raw`Con $I_2=0$ las ecuaciones dan $V_1=AV_2$ e $I_1=CV_2$.`,
      String.raw`$A=\dfrac{150\angle0^\circ}{100\angle15^\circ}=1{,}5\angle-15^\circ$ y $C=\dfrac{25\angle-45^\circ}{100\angle15^\circ}=0{,}25\angle-60^\circ$ S.`,
      String.raw`Con $V_2=0$: $V_1=-BI_2$ e $I_1=-DI_2$ (el signo menos viene de la definición con $-I_2$).`,
      String.raw`$B=-\dfrac{30\angle0^\circ}{0{,}25\angle150^\circ}=120\angle30^\circ\ \Omega$ y $D=-\dfrac{1{,}5\angle30^\circ}{0{,}25\angle150^\circ}=6\angle60^\circ$: el signo menos suma $180^\circ$ al ángulo.`,
      String.raw`$AD-BC=1{,}5\cdot6\angle45^\circ-120\cdot0{,}25\angle-30^\circ=9\angle45^\circ-30\angle-30^\circ$, que no es 1: el cuadripolo no es recíproco (puede tener fuentes dependientes).`,
    ],
    source: "Final · 22/07/2024",
    see: PARAMS,
  },
  {
    question: String.raw`Hallar los parámetros $z$ del cuadripolo formado por una resistencia de $1\ \Omega$ en serie en la entrada, una de $3\ \Omega$ entre el terminal superior y la línea común, y una de $10\ \Omega$ en serie en la salida (un T con $Z_1=1$, $Z_3=3$, $Z_2=10\ \Omega$).`,
    answer: String.raw`$z_{11}=4\ \Omega$, $z_{12}=z_{21}=3\ \Omega$, $z_{22}=13\ \Omega$, con $\det z=43\ \Omega^2$.`,
    why: [
      String.raw`$z_{11}=V_1/I_1$ con $I_2=0$: la corriente pasa por $Z_1$ y $Z_3$, entonces $z_{11}=Z_1+Z_3=4\ \Omega$.`,
      String.raw`$z_{21}=V_2/I_1$ con $I_2=0$: por $Z_2$ no circula corriente, así que $V_2$ es la caída en $Z_3$: $z_{21}=Z_3=3\ \Omega$. Es recíproco, $z_{12}=z_{21}$.`,
      String.raw`Con la entrada abierta, simétricamente, $z_{22}=Z_2+Z_3=13\ \Omega$.`,
      String.raw`$\Delta_z=4\cdot13-3\cdot3=43\ \Omega^2$.`,
      String.raw`De yapa: $[y]=\tfrac1{43}\begin{bmatrix}13&-3\\-3&4\end{bmatrix}$ S y ABCD $=\begin{bmatrix}4/3&43/3\ \Omega\\1/3\ \mathrm S&13/3\end{bmatrix}$, con $AD-BC=\tfrac{52-43}{9}=1$.`,
    ],
    source: "Final · 29/07/2024",
    see: PARAMS,
  },
  {
    question: String.raw`Explicar por qué un cuadripolo sin fuentes dependientes es recíproco y qué lo rompe.`,
    answer: String.raw`Porque la matriz de impedancias de malla es simétrica, $\Delta_{12}=\Delta_{21}$, y entonces $I_2/V_1$ (fuente en 1) es igual a $I_1/V_2$ (fuente en 2). Las fuentes dependientes rompen la simetría de la matriz de mallas.`,
    why: [
      String.raw`Se plantean las ecuaciones de malla con la fuente $V_1$ en la malla 1: por Cramer, $I_2=\dfrac{\Delta_{12}}{\Delta}V_1$.`,
      String.raw`Con la fuente en el puerto 2 se obtiene $I_1=\dfrac{\Delta_{21}}{\Delta}V_2$.`,
      String.raw`Sin fuentes dependientes $Z_{ij}=Z_{ji}$ (la impedancia común a dos mallas es la misma vista desde cualquiera), la matriz es simétrica, y entonces $\Delta_{12}=\Delta_{21}$.`,
      `Entonces la relación respuesta/excitación no cambia al intercambiar el lugar de la excitación y el de la respuesta.`,
      String.raw`Con una fuente dependiente (un transistor, un amplificador) $Z_{12}\ne Z_{21}$, la matriz deja de ser simétrica y se rompe. En parámetros: $z_{12}\neq z_{21}$, $AD-BC\neq1$.`,
    ],
    source: "Apunte de cátedra",
    see: PARAMS,
  },
  {
    question: String.raw`Demostrar que, para un cuadripolo recíproco, $AD-BC=1$.`,
    answer: String.raw`Con $A=z_{11}/z_{21}$, $B=\Delta_z/z_{21}$, $C=1/z_{21}$ y $D=z_{22}/z_{21}$ resulta $AD-BC=z_{12}/z_{21}$, que vale 1 si $z_{12}=z_{21}$.`,
    why: [
      String.raw`Con $I_2=0$: $V_1=z_{11}I_1$ y $V_2=z_{21}I_1$, entonces $A=V_1/V_2=z_{11}/z_{21}$ y $C=I_1/V_2=1/z_{21}$.`,
      String.raw`Con $V_2=0$: $z_{21}I_1+z_{22}I_2=0$, entonces $D=-I_1/I_2=z_{22}/z_{21}$. Reemplazando en $V_1$ se obtiene $B=-V_1/I_2=(z_{11}z_{22}-z_{12}z_{21})/z_{21}=\Delta_z/z_{21}$.`,
      String.raw`$AD-BC=\dfrac{z_{11}z_{22}}{z_{21}^2}-\dfrac{\Delta_z}{z_{21}^2}=\dfrac{z_{12}z_{21}}{z_{21}^2}=\dfrac{z_{12}}{z_{21}}$.`,
      String.raw`Si $z_{12}=z_{21}$ el cociente es 1. Y al revés: si $AD-BC=1$, el cuadripolo es recíproco.`,
    ],
    source: "Apunte de cátedra",
    see: PARAMS,
  },
  {
    question: String.raw`Dado un cuadripolo recíproco por sus parámetros $z$ (o $y$), ¿cuáles son los elementos del T (o del π) equivalente? ¿Siempre se pueden construir?`,
    answer: String.raw`T: $Z_1=z_{11}-z_{21}$, $Z_2=z_{22}-z_{21}$, $Z_3=z_{21}$. π: $Y_a=y_{11}+y_{21}$, $Y_b=y_{22}+y_{21}$, $Y_c=-y_{21}$. No siempre: pueden salir elementos negativos, y es un equivalente matemático.`,
    why: [
      String.raw`Un T con $Z_1$, $Z_2$ en serie y $Z_3$ en la rama central tiene $z_{11}=Z_1+Z_3$, $z_{22}=Z_2+Z_3$ y $z_{12}=z_{21}=Z_3$. Despejando, salen las fórmulas del T.`,
      String.raw`El π con $Y_a$, $Y_b$ en paralelo e $Y_c$ en serie tiene $y_{11}=Y_a+Y_c$, $y_{22}=Y_b+Y_c$ e $y_{12}=y_{21}=-Y_c$; despejando salen las del π.`,
      String.raw`Solo hay equivalentes si el cuadripolo es recíproco (tres parámetros independientes para tres elementos).`,
      String.raw`Las diferencias pueden dar resistencia o inductancia negativas: por ejemplo, dos inductancias acopladas con $L_1=1$ mH, $L_2=4$ mH y $M=2$ mH dan $Z_1=-1$ mH, $Z_2=2$ mH y $Z_3=2$ mH.`,
      String.raw`Ejemplo: el T de 1, 10 y 3 Ω tiene el π equivalente $Z_a=4{,}3\ \Omega$, $Z_b=43\ \Omega$, $Z_c=43/3\ \Omega$.`,
    ],
    source: "Apunte de cátedra",
    see: EQUIV,
  },
  {
    question: String.raw`Dos cuadripolos están conectados en cascada. ¿Cómo se obtiene el ABCD del conjunto? ¿Importa el orden?`,
    answer: String.raw`Es el producto de las matrices ABCD, en el orden de la señal: $[T]=[T_a][T_b]$. Importa el orden, porque el producto de matrices no conmuta.`,
    why: [
      String.raw`Para el primero, $[V_1;\,I_1]=[T_a]\,[V_{2a};\,-I_{2a}]$.`,
      String.raw`La salida del primero es la entrada del segundo: $V_{2a}=V_{1b}$ y $-I_{2a}=I_{1b}$ (por eso se define con $-I_2$).`,
      String.raw`Entonces $[V_1;\,I_1]=[T_a][T_b]\,[V_2;\,-I_2]$.`,
      String.raw`Ejemplo: dos T iguales de 1, 10 y 3 Ω dan $\begin{bmatrix}59/9&731/9\ \Omega\\17/9\ \mathrm S&212/9\end{bmatrix}$, con $AD-BC=1$.`,
      String.raw`El determinante de un producto es el producto de los determinantes: la cascada de recíprocos es recíproca.`,
    ],
    source: "Apunte de cátedra",
    see: EQUIV,
  },
  {
    question: String.raw`¿Por qué los parámetros ABCD se definen con la corriente $I_2$ cambiada de signo?`,
    answer: String.raw`Para que la corriente que sale del primer cuadripolo ($-I_2$) sea la que entra al siguiente ($I_1$) y las matrices ABCD simplemente se multipliquen en una conexión en cadena.`,
    why: [
      String.raw`Con las dos corrientes entrando, $I_2$ del primer cuadripolo tiene el sentido opuesto a la $I_1$ del segundo.`,
      String.raw`Si se definiera $[V_1;\,I_1]=[T][V_2;\,I_2]$ habría que invertir un signo en cada unión.`,
      String.raw`Con $[V_1;\,I_1]=[T][V_2;\,-I_2]$, la columna de salida del primero es exactamente la de entrada del siguiente.`,
      String.raw`Consecuencia: $V_1=AV_2-BI_2$, $I_1=CV_2-DI_2$. Cada texto tiene su propia convención: hay que leerla antes de aplicar fórmulas.`,
    ],
    source: "Apunte de cátedra",
    see: PARAMS,
  },
  {
    question: String.raw`¿Qué son las impedancias imagen de un cuadripolo y cómo se calculan a partir de ABCD?`,
    answer: String.raw`Son $Z_{I1}$ y $Z_{I2}$ tales que, cargando el puerto 2 con $Z_{I2}$, la entrada ve $Z_{I1}$, y cargando el puerto 1 con $Z_{I1}$, desde el puerto 2 se ve $Z_{I2}$: $Z_{I1}=\sqrt{AB/(CD)}$ y $Z_{I2}=\sqrt{BD/(AC)}$.`,
    why: [
      String.raw`Se piensa en una cadena doblemente infinita de cuadripolos iguales conectados alternadamente (1 con 1, 2 con 2). Desde un tipo de punto se ve $Z_{I1}$ a izquierda y derecha, y desde el otro, $Z_{I2}$.`,
      String.raw`Condición 1: $Z_{I1}=\dfrac{AZ_{I2}+B}{CZ_{I2}+D}$. Condición 2 (de puerto 2 a puerto 1, con $A\leftrightarrow D$): $Z_{I2}=\dfrac{DZ_{I1}+B}{CZ_{I1}+A}$.`,
      String.raw`Resolviendo las dos se llega a $Z_{I1}=\sqrt{\dfrac{AB}{CD}}$ y $Z_{I2}=\sqrt{\dfrac{BD}{AC}}$.`,
      String.raw`Como tercer parámetro se toma $\theta$ con $e^{\theta}=\sqrt{V_1I_1/(V_2I_2)}=\sqrt{AD}+\sqrt{BC}$ (con las corrientes de la convención ABCD).`,
      String.raw`Si el cuadripolo es simétrico, $Z_{I1}=Z_{I2}=Z_0=\sqrt{B/C}$ y $\theta=\Gamma$.`,
    ],
    source: "Apunte de cátedra",
    see: EQUIV,
  },
  {
    question: String.raw`¿Qué relaciones cumple un cuadripolo simétrico (recíproco y con las dos entradas intercambiables)? ¿Cuántos parámetros independientes tiene?`,
    answer: String.raw`$z_{11}=z_{22}$, $y_{11}=y_{22}$, $A=D$, $h_{11}=g_{22}$ y $g_{11}=h_{22}$, además de las de reciprocidad. Tiene 2 parámetros independientes.`,
    why: [
      String.raw`Si las entradas son intercambiables, la matriz tiene que ser la misma al intercambiar los puertos: en $z$ e $y$ eso es $11=22$.`,
      String.raw`En ABCD, invertir la relación (salida en función de la entrada) da $[D\,B;\,C\,A]$ para un recíproco; que sea igual a $[A\,B;\,C\,D]$ implica $A=D$.`,
      String.raw`Con la reciprocidad ($z_{12}=z_{21}$, $AD-BC=1$, $h_{12}=-h_{21}$) quedan 2 libres: por ejemplo $Z_0=\sqrt{B/C}$ y $\Gamma=\operatorname{arcosh}A$.`,
      String.raw`Ejemplo: un T de 100, 100 y 400 Ω tiene $A=D=1{,}25$, $B=225\ \Omega$, $C=2{,}5$ mS, $Z_0=300\ \Omega$ y $\Gamma=\ln2=0{,}693$ Np.`,
    ],
    source: "Apunte de cátedra",
    see: EQUIV,
  },
  {
    question: String.raw`¿Cuál es la relación entre las matrices $[z]$ e $[y]$ de un cuadripolo? ¿Siempre existen las dos?`,
    answer: String.raw`Son inversas una de la otra: $[y]=[z]^{-1}=\tfrac1{\Delta_z}\begin{bmatrix}z_{22}&-z_{12}\\-z_{21}&z_{11}\end{bmatrix}$. No siempre existen: si $\Delta_z=0$ no hay $y$ (ni a la inversa).`,
    why: [
      String.raw`$[z]$ expresa las tensiones en función de las corrientes y $[y]$ las corrientes en función de las tensiones; una es la inversa de la otra.`,
      String.raw`Invertir una matriz de $2\times2$: se intercambian los elementos de la diagonal, se cambia el signo de los otros y se divide por el determinante.`,
      String.raw`Si $\Delta_z=0$ no se puede invertir. Por ejemplo, una impedancia en serie pura $Z$ tiene $[z]=\begin{bmatrix}Z&Z\\Z&Z\end{bmatrix}$ (singular) y no tiene parámetros $y$, y un transformador ideal no tiene ni $z$ ni $y$.`,
      String.raw`Para el T de 1, 10 y 3 Ω: $\Delta_z=43$ y $[y]=\tfrac1{43}\begin{bmatrix}13&-3\\-3&4\end{bmatrix}$ S. Si el cuadripolo es recíproco, las dos son simétricas.`,
    ],
    source: "Apunte de cátedra",
    see: PARAMS,
  },
];
