import type { DefenseQuestion } from "@/components/Defense";

const FIRST = {
  href: "/notes/transitorios-primer-orden",
  label: "Apunte de transitorios de primer orden",
};
const RLC = {
  href: "/notes/transitorios-rlc",
  label: "Apunte de transitorios RLC",
};

/** Theory points and exercises of the transient-regime topic. */
export const TRANSITORIOS: DefenseQuestion[] = [
  {
    question:
      "Dos capacitores $C_1=1\\,\\mu F$ cargado a $100\\,V$ y $C_2=2\\,\\mu F$ cargado a $25\\,V$, con la placa positiva arriba en los dos, se conectan en un único lazo mediante una llave y una resistencia $R=75\\,\\Omega$ (placas superiores unidas por la llave, inferiores por $R$). Hallar $u_{C1}(t)$, $u_{C2}(t)$ e $i(t)$ para $t>0$.",
    answer: String.raw`Con $\tau=50\,\mu s$: $i=e^{-t/\tau}\,A$, $u_{C1}=50+50e^{-t/\tau}\,V$ y $u_{C2}=50-25e^{-t/\tau}\,V$.`,
    why: [
      String.raw`Los dos capacitores quedan en serie con $R$. La fem neta del lazo es $100-25=75\,V$, así que $i(0^+)=75/75=1\,A$ (sale de $C_1$ y entra por la placa positiva de $C_2$).`,
      String.raw`Capacidad equivalente serie: $C_{eq}=\dfrac{1\cdot2}{1+2}=\tfrac23\,\mu F$, y $\tau=RC_{eq}=75\cdot\tfrac23\,\mu s=50\,\mu s$. Por eso $i(t)=e^{-t/\tau}\,A$.`,
      String.raw`Conservación de la carga en la placa superior unida: $C_1\cdot100+C_2\cdot25=150\,\mu C=(C_1+C_2)\,U_f$, entonces $U_f=50\,V$ en los dos.`,
      String.raw`$u_{C1}=U_f+(100-50)e^{-t/\tau}=50+50e^{-t/\tau}$ y $u_{C2}=50+(25-50)e^{-t/\tau}=50-25e^{-t/\tau}$. Se comprueba con $\int_0^\infty i\,dt=\tau\cdot1\,A=50\,\mu C$: $C_1$ pierde $50\,V$ y $C_2$ gana $25\,V$.`,
      String.raw`Energía: inicial $\tfrac12C_1\,100^2+\tfrac12C_2\,25^2=5625\,\mu J$; final $\tfrac12(C_1+C_2)50^2=3750\,\mu J$. La diferencia, $1875\,\mu J$, es lo que disipa $R$: $\int Ri^2dt=R\,\tau/2\cdot1^2=1875\,\mu J$.`,
    ],
    source: "Final · 22/07/2024",
    see: FIRST,
  },
  {
    question:
      "Enunciar las leyes de conmutación. ¿Qué variables pueden saltar en $t=0$?",
    answer: String.raw`La tensión del capacitor y la corriente del inductor son continuas: $u_C(0^-)=u_C(0^+)$ e $i_L(0^-)=i_L(0^+)$. Cualquier otra variable puede saltar.`,
    why: [
      String.raw`La energía $\tfrac12Cu_C^2$ y $\tfrac12Li_L^2$ no puede variar instantáneamente con potencias finitas.`,
      String.raw`Un capacitor descargado se comporta en $t=0^+$ como un cortocircuito y un inductor sin corriente como un circuito abierto; con energía almacenada se reemplazan por una fuente de tensión $U_0$ y una de corriente $I_0$.`,
      String.raw`La corriente del capacitor y la tensión del inductor salen de las leyes de Kirchhoff en $t=0^+$.`,
    ],
    source: "Apunte de cátedra",
    see: FIRST,
  },
  {
    question:
      "¿Qué es la constante de tiempo $\\tau$ de un circuito de primer orden y qué pasa a los $5\\tau$?",
    answer: String.raw`Es el tiempo que tarda el transitorio en reducirse a $e^{-1}$ ($36{,}8\,\%$): $\tau=RC$ o $\tau=L/R$. A los $5\tau$ queda menos del $1\,\%$ ($0{,}67\,\%$), por lo que se lo considera extinguido.`,
    why: [
      String.raw`$x(t)=x_f+(x(0^+)-x_f)e^{-t/\tau}$: a $t=\tau$ completó el $63{,}2\,\%$ del cambio, a $5\tau$ el $99{,}3\,\%$.`,
      String.raw`La tangente en $t=0$ corta la asíntota en $t=\tau$.`,
      String.raw`$R$ en $\tau$ es la resistencia de Thévenin vista desde el elemento.`,
    ],
    source: "Apunte de cátedra",
    see: FIRST,
  },
  {
    question:
      "Método para resolver un circuito de primer orden con una llave y varias resistencias.",
    answer: String.raw`Hallar la condición inicial de $u_C$ o $i_L$, reemplazar el resto por Thévenin para $t>0$, calcular $\tau$ y el valor final, y escribir $x=x_f+(x(0^+)-x_f)e^{-t/\tau}$.`,
    why: [
      String.raw`Antes de $t=0$: régimen permanente con la llave en su posición anterior; de ahí $x(0^-)=x(0^+)$.`,
      String.raw`Para $t>0$: $V_{th}$ y $R_{th}$ vistas desde el elemento; $\tau=R_{th}C$ o $L/R_{th}$.`,
      String.raw`Valor final: capacitor abierto ($u_C=V_{th}$) o inductor en cortocircuito ($i_L=V_{th}/R_{th}$).`,
      String.raw`Las demás variables se obtienen de $x(t)$.`,
    ],
    source: "Apunte de cátedra",
    see: FIRST,
  },
  {
    question:
      "¿Cómo se determina el tipo de amortiguamiento de un RLC y cómo cambia la respuesta?",
    answer: String.raw`Con la ecuación característica $p^2+2\alpha p+\omega_0^2=0$: si $\delta=\alpha/\omega_0>1$ es sobreamortiguado (raíces reales distintas), si $\delta=1$ crítico (raíz doble) y si $\delta<1$ subamortiguado (raíces complejas $-\alpha\pm j\omega_d$).`,
    why: [
      String.raw`Serie: $\alpha=R/2L$, $\omega_0=1/\sqrt{LC}$. Paralelo: $\alpha=1/2RC$.`,
      String.raw`El caso depende solo de $R,L,C$: no cambia con la fuente ni con las condiciones iniciales.`,
      String.raw`Con fuente, la respuesta completa es forzada más natural; la natural tiene las formas $A_1e^{p_1t}+A_2e^{p_2t}$, $(A_1+A_2t)e^{-\alpha t}$ o $Ke^{-\alpha t}\cos(\omega_dt+\phi)$.`,
      String.raw`Las constantes salen de $u_C(0^+)$ y $u_C'(0^+)=i(0^+)/C$ evaluadas en la solución completa (con la forzada).`,
    ],
    source: "Apunte de cátedra",
    see: RLC,
  },
  {
    question: "Resistencia crítica de un RLC serie y de un RLC paralelo.",
    answer: String.raw`Serie: $R_{crit}=2\sqrt{L/C}$. Paralelo: $R_{crit}=\tfrac12\sqrt{L/C}$.`,
    why: [
      String.raw`Serie: $\delta=1\Rightarrow R/2L=1/\sqrt{LC}$. Si $R>R_{crit}$ sobreamortiguado.`,
      String.raw`Paralelo: $\delta=1\Rightarrow1/(2RC)=1/\sqrt{LC}$. Es al revés: sobreamortiguado si $R<R_{crit}$.`,
      String.raw`Con $L=0{,}1\,H$ y $C=10\,\mu F$: $200\,\Omega$ en serie y $50\,\Omega$ en paralelo.`,
    ],
    source: "Apunte de cátedra",
    see: RLC,
  },
  {
    question:
      "Condiciones iniciales de un circuito de segundo orden: ¿cómo se obtiene $di/dt(0^+)$ a partir de $u_C(0)$?",
    answer: String.raw`Con la malla en $t=0^+$: $L\,\dfrac{di}{dt}(0^+)=v_s(0^+)-R\,i(0^+)-u_C(0^+)$.`,
    why: [
      String.raw`$i(0^+)$ e $u_C(0^+)$ se conservan por las leyes de conmutación.`,
      String.raw`Si la incógnita es $u_C$: $u_C'(0^+)=i(0^+)/C$.`,
      String.raw`Ejemplo de cátedra: $v'(0)=-4i(0)-v(0)+v_f(0)=-4-6+6=-4\,V/s$.`,
    ],
    source: "Apunte de cátedra",
    see: RLC,
  },
  {
    question:
      "RLC serie con $R=40\\,\\Omega$, $L=0{,}1\\,H$, $C=10\\,\\mu F$ y escalón $V_s=50\\,V$ desde el reposo: hallar el tipo de respuesta y el sobrepico de $u_C$.",
    answer: String.raw`Subamortiguado ($\delta=0{,}2$); el sobrepico es $52{,}7\,\%$: $u_C$ llega a $76{,}33\,V$ en $3{,}206\,ms$.`,
    why: [
      String.raw`$\alpha=R/2L=200$, $\omega_0=1000$, $\delta=0{,}2<1$ y $\omega_d=\sqrt{10^6-200^2}=979{,}8\,rad/s$.`,
      String.raw`$u_C=50-50e^{-200t}(\cos\omega_dt+0{,}2041\sin\omega_dt)$.`,
      String.raw`Máximo cuando $i=0$: $t=\pi/\omega_d=3{,}206\,ms$; sobrepico $e^{-\pi\alpha/\omega_d}=0{,}5266$.`,
    ],
    source: "Apunte de cátedra",
    see: RLC,
  },
  {
    question:
      "Una fuente de $v_s=V_m\\sin(\\omega t+\\theta)$ se cierra sobre un RL. ¿Cuándo no hay transitorio?",
    answer: String.raw`Cuando $\theta=\varphi=\arctan(\omega L/R)$: la corriente arranca ya en el régimen permanente.`,
    why: [
      String.raw`$i=I\sin(\omega t+\theta-\varphi)-I\sin(\theta-\varphi)e^{-t/\tau}$.`,
      String.raw`El término natural se anula si $\sin(\theta-\varphi)=0$ y es máximo si $\theta-\varphi=\pm90^\circ$.`,
    ],
    source: "Apunte de cátedra",
    see: FIRST,
  },
];
