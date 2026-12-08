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
  BodeFiltersFigure,
  BodePolarFigure,
} from "@/components/diagrams/BodeFigures";

export const metadata: Metadata = {
  title: "Respuesta en frecuencia",
  description:
    "Por qué s = jω, régimen permanente senoidal, medición experimental, Fourier, diagramas polar y de Black, y filtros básicos.",
};

export default function Page() {
  return (
    <NotePage
      title="Respuesta en frecuencia"
      intro="Qué hace un sistema lineal con una senoide: por qué alcanza con reemplazar s por jω, cómo se mide, cómo se extiende a señales periódicas y qué familias de filtros salen de ahí."
    >
      <NoteSection title="1 · Por qué s = jω">
        <P>{String.raw`Sea $G(s)=p(s)/q(s)$ estable y la entrada $u(t)=U_0\sin\omega t$, o sea $U(s)=U_0\omega/(s^2+\omega^2)$. La salida es:`}</P>
        <Eq tex="Y(s)=G(s)\frac{U_0\,\omega}{s^2+\omega^2}=\frac{a}{s+j\omega}+\frac{\bar a}{s-j\omega}+\sum_i\frac{b_i}{s+p_i}" />
        <P>{String.raw`Si el sistema es estable, los términos $b_i e^{-p_it}$ (y los de polos múltiples, $t^re^{-pt}$) desaparecen: es el transitorio. Queda el régimen permanente, con los residuos:`}</P>
        <Eq tex="\bar a=\left[G(s)\frac{U_0\omega}{s+j\omega}\cdot\frac{1}{s-j\omega}\cdot(s-j\omega)\right]_{s=j\omega}\Rightarrow\ \bar a=\frac{U_0\,G(j\omega)}{2j},\quad a=-\frac{U_0\,G(-j\omega)}{2j}" />
        <P>{String.raw`Escribiendo $G(j\omega)=|G|e^{j\varphi}$ y $G(-j\omega)=|G|e^{-j\varphi}$ (coeficientes reales):`}</P>
        <Eq
          tex="y_{ss}(t)=U_0|G(j\omega)|\,\frac{e^{j(\omega t+\varphi)}-e^{-j(\omega t+\varphi)}}{2j}=U_0\,|G(j\omega)|\sin(\omega t+\varphi)"
          n="1"
        />
        <P>{String.raw`La salida es otra senoide de la misma frecuencia, con amplitud multiplicada por $|G(j\omega)|$ y desfasada $\varphi=\angle G(j\omega)$. Por eso la respuesta en frecuencia se obtiene reemplazando $s\to j\omega$. Esa sustitución vale solo para el régimen permanente senoidal y para un sistema estable.`}</P>
        <P>{String.raw`Ejemplo: $\dot y+ay=bu$ con $u=e^{j\omega t}$. La solución particular es $y=\dfrac{b}{j\omega+a}e^{j\omega t}$, que es $G(j\omega)u$ con $G(s)=b/(s+a)$.`}</P>
        <Callout title="Medición experimental">
          <P>{String.raw`La propiedad sugiere cómo medir $G(j\omega)$: se aplican senoides de distintas frecuencias y, con el osciloscopio, se mide para cada una el cociente de amplitudes $|G|=Y_0/U_0$ y el desfase. El desfase medido en segundos es $\Delta t=\varphi/\omega$, y $\varphi=-360^\circ f\,\Delta t$ cuando la salida se retrasa.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="2 · Entradas no senoidales: Fourier">
        <P>{String.raw`Como el sistema es lineal, vale la superposición. Una señal periódica se desarrolla en serie de Fourier, $f(t)=\sum c_n\sin(\omega_nt+\varphi_n)$, y la salida es la suma de las salidas a cada armónico:`}</P>
        <Eq tex="y(t)=\sum_n c_n\,|G(j\omega_n)|\,\sin\big(\omega_nt+\varphi_n+\angle G(j\omega_n)\big)" />
        <P>{String.raw`Para una onda cuadrada de amplitud 1, $c_n=\frac{4}{\pi n}$ con $n$ impar. Si pasa por un RC pasa-bajos y la fundamental coincide con la frecuencia de corte ($\omega_0=\omega_c$), cada armónico $n\omega_c$ se escala por $1/\sqrt{1+n^2}$ y se retrasa $\arctan n$:`}</P>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th>n</th>
                <th>entrada</th>
                <th>|G|</th>
                <th>fase</th>
                <th>salida</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              <tr>
                <td>1</td>
                <td>1,2732</td>
                <td>0,7071</td>
                <td>−45,00°</td>
                <td>0,9003</td>
              </tr>
              <tr>
                <td>3</td>
                <td>0,4244</td>
                <td>0,3162</td>
                <td>−71,57°</td>
                <td>0,1342</td>
              </tr>
              <tr>
                <td>5</td>
                <td>0,2546</td>
                <td>0,1961</td>
                <td>−78,69°</td>
                <td>0,0499</td>
              </tr>
            </tbody>
          </table>
        </div>
        <P>{String.raw`Los armónicos altos se atenúan más: la onda cuadrada sale redondeada. Para señales no periódicas se usa la transformada de Fourier: $F(j\omega)=\int f(t)e^{-j\omega t}dt$ y $Y(j\omega)=G(j\omega)F(j\omega)$.`}</P>
      </NoteSection>

      <NoteSection title="3 · Diagramas polar (Nyquist) y de Black">
        <P>{String.raw`En el diagrama polar se dibuja el vector $G(j\omega)$ para $\omega$ de 0 a $\infty$. Para $G=1/(1+j\omega\tau)$, con $u=\omega\tau$: $X=1/(1+u^2)$ e $Y=-u/(1+u^2)$, de donde $X^2+Y^2=X$: es la semicircunferencia inferior de centro $(\tfrac12,0)$ y radio $\tfrac12$. El diagrama de Black dibuja el módulo en dB contra la fase en grados.`}</P>
        <BodePolarFigure />
      </NoteSection>

      <NoteSection title="4 · Filtros">
        <P>{String.raw`Un filtro es un circuito sensible a la frecuencia. Según la banda que dejan pasar hay cuatro familias: pasa-bajos, pasa-altos, pasa-banda y rechaza-banda.`}</P>
        <BodeFiltersFigure />
        <P>{String.raw`Pasa-bajos RC (salida en C): $G=1/(1+s/\omega_c)$ con $\omega_c=1/RC$. Pasa-altos RC (salida en R): $G=\dfrac{s/\omega_c}{1+s/\omega_c}$. La frecuencia de corte es aquella donde el módulo cae a $1/\sqrt2$ (−3 dB) de su valor máximo.`}</P>
        <P>{String.raw`Caso del pasa-altos con $R=1\,\text{k}\Omega$, $C=100$ nF: $\omega_c=10^4$ rad/s ($f_c=1{,}59$ kHz). En $0{,}1\omega_c$: $|T|=0{,}0995$ y $+84{,}3^\circ$; en $\omega_c$: $0{,}707$ y $+45^\circ$; en $10\omega_c$: $0{,}995$ y $+5{,}7^\circ$. Para graficar la salida ante una senoide de amplitud $V_p$ y frecuencia $f$ se calcula $|T|$ y la fase en esa $f$, y se dibuja una senoide de amplitud $|T|V_p$ adelantada esa fase respecto de la entrada.`}</P>
        <P>{String.raw`Pasa-banda y Q. En un circuito resonante, $T=\dfrac{2\delta s/\omega_0}{1+2\delta s/\omega_0+s^2/\omega_0^2}$, con $Q=1/(2\delta)$ y ancho de banda $BW=\omega_0/Q$ (entre los puntos de −3 dB, $\omega_0(\sqrt{1+\delta^2}\pm\delta)$).`}</P>
        <P>{String.raw`Ejemplo de examen: $R_1$ en serie con el paralelo de $L$ y $C_1$, salida abierta tomada sobre ese paralelo ($R_2$ no conduce corriente y no influye). $T=\dfrac{sL}{R_1LCs^2+Ls+R_1}$. Con $R_1=1$ kΩ, $L=1$ µH, $C=1$ µF: $\omega_0=10^6$ rad/s, $|T_{max}|=1$ en $\omega_0$, $Q=R_1\sqrt{C/L}=1000$, $\delta=5\cdot10^{-4}$ y $BW=1000$ rad/s (cortes en $0{,}9995\cdot10^6$ y $1{,}0005\cdot10^6$ rad/s).`}</P>
        <Callout title="Sobre los filtros pasivos">
          <P>{String.raw`Cada polo agrega −20 dB/déc de caída. Un solo RC cae lento; para pendientes más netas hacen falta más polos (más L o C) o filtros activos. Los pasa-banda muy angostos se hacen con circuitos resonantes.`}</P>
        </Callout>
        <TryIt href="/simulators/bode">
          Ver las curvas en el simulador de Bode
        </TryIt>
        <TryIt href="/notes/diagramas-de-bode">Diagramas de Bode</TryIt>
      </NoteSection>
    </NotePage>
  );
}
