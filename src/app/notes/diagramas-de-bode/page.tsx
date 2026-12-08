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
  BodeBandPassFigure,
  BodeExamFigure,
  BodeFirstOrderFigure,
  BodeNonMinimumFigure,
  BodeSecondOrderFigure,
  BodeSlideFigure,
  BodeSynthesisFigure,
} from "@/components/diagrams/BodeFigures";

export const metadata: Metadata = {
  title: "Diagramas de Bode",
  description:
    "Forma de Bode, factores elementales, trazado asintótico, fase no mínima, resonancia de polos complejos y síntesis desde un diagrama.",
};

export default function Page() {
  return (
    <NotePage
      title="Diagramas de Bode"
      intro="Cómo trazar a mano el módulo y la fase de G(jω): se factoriza en términos elementales, se dibuja cada uno con rectas y se suman. También el camino inverso, de un diagrama a G(s)."
    >
      <NoteSection title="1 · Idea y procedimiento">
        <P>{String.raw`Se grafica $20\log_{10}|G(j\omega)|$ (dB) y $\angle G(j\omega)$ (grados) contra $\omega$ en escala logarítmica. Una década es el intervalo de $\omega$ a $10\omega$ (20 dB = factor 10 en módulo); una octava, de $\omega$ a $2\omega$ (+20 dB/déc ≈ 6 dB/oct). Como el logaritmo convierte productos en sumas, el diagrama de un producto es la suma de los diagramas de cada factor.`}</P>
        <ol className="ml-5 list-decimal space-y-1">
          <li>
            <P>{String.raw`Pasar $G(s)$ a forma de Bode (cada factor con término independiente 1) y calcular $K_B$.`}</P>
          </li>
          <li>
            <P>{String.raw`Identificar los factores: constante, $s^n$, polos y ceros reales, pares complejos.`}</P>
          </li>
          <li>
            <P>{String.raw`Trazar la asíntota de cada uno y sumarlas (la pendiente cambia en cada esquina).`}</P>
          </li>
          <li>
            <P>{String.raw`Suavizar la curva real con los errores conocidos en las esquinas; sumar las fases.`}</P>
          </li>
        </ol>
        <Eq
          tex="G(j\omega)=K_B\,(j\omega)^n\prod\left(1\pm\frac{j\omega}{\omega_i}\right)^{\pm1}\prod\left(1-\frac{\omega^2}{\omega_n^2}+j\,2\delta\frac{\omega}{\omega_n}\right)^{\pm1}"
          n="1"
        />
      </NoteSection>

      <NoteSection title="2 · Factores elementales">
        <P>{String.raw`Constante $K_B$: recta horizontal en $20\log|K_B|$; fase $0^\circ$ (o $180^\circ$ si $K_B<0$).`}</P>
        <P>{String.raw`Integrador $1/s$ y derivador $s$: rectas de $\mp20$ dB/déc que pasan por 0 dB en $\omega=1$; fase $\mp90^\circ$. Con $s^n$: $20n$ dB/déc y $90n^\circ$.`}</P>
        <P>{String.raw`Polo real simple $1/(1+s/\omega_c)$: 0 dB hasta $\omega_c$ y luego −20 dB/déc. La fase es $-\arctan(\omega/\omega_c)$: vale 0° hasta $\omega_c/10$, −45° en $\omega_c$, −90° desde $10\omega_c$ (rampa de −45°/déc). El cero real es su espejo: +20 dB/déc y fase +90°.`}</P>
        <BodeFirstOrderFigure />
        <P>{String.raw`Por qué el error máximo es 3 dB. En $\omega=\omega_c$: $|1+j|=\sqrt2$, o sea $10\log 2=3{,}01$ dB, y la asíntota vale 0 dB allí. Lejos de la esquina el error es menor (a una octava, en $\omega_c/2$ o $2\omega_c$, es 0,97 dB). Para un polo o cero doble el error es el doble: 6,02 dB.`}</P>
        <P>{String.raw`Fase no mínima. El factor $1-s/\omega_c$ (raíz en el semiplano derecho) tiene el mismo módulo que $1+s/\omega_c$, pero la fase opuesta: $-\arctan(\omega/\omega_c)$ en vez de $+\arctan$. Si se escribe $(s-c)$ con $c>0$, el signo menos queda en $K_B<0$ (suma 180° constante). Un polo y un cero simétricos forman un pasa-todo: 0 dB y fase hasta −180°.`}</P>
        <BodeNonMinimumFigure />
        <P>{String.raw`Polos complejos $1/(1+2\delta s/\omega_n+s^2/\omega_n^2)$: asíntotas de 0 dB y −40 dB/déc que se cortan en $\omega_n$, y fase de 0° a −180° (−90° en $\omega_n$). Las asíntotas no dependen de $\delta$; la curva cerca de $\omega_n$ sí. En $\omega_n$ el módulo es $1/(2\delta)$: el error vale $-20\log(2\delta)$ dB, que es 0 para $\delta=0{,}5$ y positivo (pico) para $\delta<0{,}5$. Con $\delta=1$ es el polo doble real (−6 dB).`}</P>
        <BodeSecondOrderFigure />
        <P>{String.raw`Resonancia. El máximo de $|G|$ se da donde $(1-u^2)^2+4\delta^2u^2$ es mínimo ($u=\omega/\omega_n$):`}</P>
        <Eq
          tex="\omega_r=\omega_n\sqrt{1-2\delta^2}\qquad M_r=\frac{1}{2\delta\sqrt{1-\delta^2}}\qquad(\delta<0{,}707)"
          n="2"
        />
        <P>{String.raw`Para $\delta\ge0{,}707$ no hay pico. Para elegir $\delta$ dado un pico $M_r$: $\delta^2=\tfrac12\left(1-\sqrt{1-1/M_r^2}\right)$; por ejemplo, $M_r=2$ (6,02 dB) da $\delta=0{,}259$.`}</P>
        <Callout title="Pitfalls">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`El diagrama asintótico solo vale para $\delta$ chico como aproximación del pico; con $\delta=0$ los polos están sobre el eje imaginario y el pico es infinito.`}</P>
            </li>
            <li>
              <P>{String.raw`Polos en el origen: la curva no empieza horizontal. Se la ancla con $K_B$ en $\omega=1$ ($20\log|K_B|$ dB).`}</P>
            </li>
            <li>
              <P>{String.raw`Polos y ceros con módulos idénticos pueden tener fases distintas: el módulo no alcanza para saber si es de fase mínima.`}</P>
            </li>
          </ul>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Ejemplo: el G del examen">
        <P>{String.raw`$G(s)=\dfrac{40(s+10)}{(s+20)(s+30)}=\dfrac23\cdot\dfrac{1+s/10}{(1+s/20)(1+s/30)}$. Factores: $K_B=2/3$ (−3,52 dB), cero en 10, polos en 20 y 30. Pendientes: 0 hasta 10 rad/s, +20 entre 10 y 20, 0 entre 20 y 30 y −20 dB/déc desde 30. A alta frecuencia $G\to40/s$.`}</P>
        <BodeExamFigure />
        <P>{String.raw`Valores reales: en $\omega=10$, $-1{,}94$ dB y fase 0°; en 20, $-1{,}14$ dB y $-15{,}3^\circ$; en 30, $-1{,}65$ dB y $-29{,}7^\circ$; la fase tiende a $-90^\circ$ (+90 −90 −90 de los tres factores). La ganancia en continua es 2/3 = −3,52 dB.`}</P>
      </NoteSection>

      <NoteSection title="4 · Ejemplo de la cátedra con polos complejos">
        <P>{String.raw`$G(s)=\dfrac{10(s+3)}{s(s+2)(s^2+s+2)}$. Con $s^2+s+2=2(1+s/2+s^2/2)$: $\omega_n=\sqrt2$ y $2\delta/\omega_n=1/2$, o sea $\delta=0{,}3536$. $K_B=10\cdot3/(2\cdot2)=7{,}5$. Las esquinas están en 3, 2 y $\sqrt2$ rad/s. Pendientes: −20 (integrador), −60 desde $\sqrt2$, −80 desde 2 y −60 dB/déc desde 3. Como $\delta<0{,}707$ hay pico: $M_r=1{,}512$ (3,59 dB) en $\omega_r=1{,}225$ rad/s.`}</P>
        <BodeSlideFigure />
      </NoteSection>

      <NoteSection title="5 · Lectura inversa: de la asíntota a G(s)">
        <P>{String.raw`Dado un diagrama asintótico se leen las pendientes: cada vez que la pendiente baja 20 dB/déc hay un polo real en esa esquina; si sube 20, un cero; un cambio de 40 con pico es un par complejo. La pendiente inicial da los polos o ceros en el origen y el nivel da $K_B$. Para $\delta$ se mide el pico: $M_r=1/(2\delta\sqrt{1-\delta^2})$.`}</P>
        <P>{String.raw`Ejemplo: sin ceros y con dos polos en $f_1=10$ Hz y $f_2=1$ MHz, con 100 dB en continua. $A(0)=10^5$, $\omega_1=2\pi\cdot10$, $\omega_2=2\pi\cdot10^6$:`}</P>
        <Eq tex="A(s)=\frac{K}{(s+\omega_1)(s+\omega_2)}\ ,\quad K=10^5\,\omega_1\omega_2=4\pi^2\cdot10^{12}" />
        <P>{String.raw`En forma de Bode: $10^5/[(1+s/\omega_1)(1+s/\omega_2)]$. Entre las dos esquinas hay 5 décadas a −20 dB/déc: la asíntota baja 100 dB y llega a 0 dB justo en 1 MHz. (Poner $(s-\omega)$ en vez de $(s+\omega)$ da el mismo módulo con polos inestables.)`}</P>
        <BodeSynthesisFigure />
        <P>{String.raw`Pasa-banda del examen: $T(s)=\dfrac{s/(R_1C)}{s^2+s/(R_1C)+1/(LC)}$ con $R_1=1$ kΩ, $L=1$ µH, $C=1$ µF: forma de Bode $10^{-9}s/(1+10^{-9}s+10^{-12}s^2)$, derivador, $\omega_n=10^6$ rad/s y $\delta=5\cdot10^{-4}$, con $|T|_{max}=1$ (0 dB).`}</P>
        <BodeBandPassFigure />
        <TryIt href="/simulators/bode">Armar y comparar con el simulador</TryIt>
        <TryIt href="/notes/respuesta-en-frecuencia">
          Respuesta en frecuencia
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
