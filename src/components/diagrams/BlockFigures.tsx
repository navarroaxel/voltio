import { Box, BlockFigure, Dot, Sig, Sum, Wire } from "./BlockPrimitives";

/** The three elements of a block diagram. */
export function BlockElementsFigure() {
  return (
    <BlockFigure
      width={520}
      height={110}
      label="Elementos de un diagrama de bloques"
      caption="Bloque (función de transferencia), punto suma y punto de ramificación."
    >
      {/* block */}
      <Sig x={20} y={52}>
        U(s)
      </Sig>
      <Wire
        pts={[
          [36, 48],
          [70, 48],
        ]}
      />
      <Box cx={96} cy={48} w={52} label="G(s)" />
      <Wire
        pts={[
          [122, 48],
          [160, 48],
        ]}
      />
      <Sig x={176} y={52}>
        Y(s)
      </Sig>
      <Sig x={96} y={95} size={12}>
        Y = G · U
      </Sig>
      {/* summing point */}
      <Sig x={225} y={31}>
        U₁
      </Sig>
      <Wire
        pts={[
          [240, 28],
          [276, 42],
        ]}
      />
      <Sum cx={288} cy={48} signs={{ top: "+", bottom: "−" }} />
      <Sig x={282} y={90}>
        U₂
      </Sig>
      <Wire
        pts={[
          [282, 80],
          [288, 60],
        ]}
      />
      <Wire
        pts={[
          [298, 48],
          [336, 48],
        ]}
      />
      <Sig x={350} y={52}>
        E
      </Sig>
      <Sig x={288} y={105} size={12}>
        E = U₁ − U₂
      </Sig>
      {/* pickoff */}
      <Wire
        pts={[
          [400, 48],
          [450, 48],
        ]}
        head={false}
      />
      <Dot x={430} y={48} />
      <Wire
        pts={[
          [450, 48],
          [488, 48],
        ]}
      />
      <Wire
        pts={[
          [430, 48],
          [430, 82],
        ]}
      />
      <Sig x={500} y={52}>
        X
      </Sig>
      <Sig x={430} y={96}>
        X
      </Sig>
      <Sig x={405} y={34} size={12}>
        X
      </Sig>
    </BlockFigure>
  );
}

export function BlockSeriesFigure() {
  return (
    <BlockFigure
      width={520}
      height={120}
      label="Dos bloques en serie y su equivalente"
      caption="Serie: las funciones de transferencia se multiplican."
    >
      <Sig x={16} y={42}>
        U
      </Sig>
      <Wire
        pts={[
          [28, 38],
          [96, 38],
        ]}
      />
      <Box cx={120} cy={38} label="G₁" />
      <Wire
        pts={[
          [142, 38],
          [214, 38],
        ]}
      />
      <Sig x={178} y={30} size={12}>
        Y₁
      </Sig>
      <Box cx={238} cy={38} label="G₂" />
      <Wire
        pts={[
          [260, 38],
          [320, 38],
        ]}
      />
      <Sig x={334} y={42}>
        Y
      </Sig>
      <Sig x={460} y={42} size={12}>
        ≡
      </Sig>
      <Wire
        pts={[
          [28, 94],
          [200, 94],
        ]}
      />
      <Box cx={240} cy={94} w={88} label="G₁ · G₂" />
      <Wire
        pts={[
          [284, 94],
          [320, 94],
        ]}
      />
      <Sig x={16} y={98}>
        U
      </Sig>
      <Sig x={334} y={98}>
        Y
      </Sig>
    </BlockFigure>
  );
}

export function BlockParallelFigure() {
  return (
    <BlockFigure
      width={520}
      height={150}
      label="Dos bloques en paralelo y su equivalente"
      caption="Paralelo: las funciones de transferencia se suman (con el signo de cada rama en el sumador)."
    >
      <Sig x={14} y={52}>
        U
      </Sig>
      <Wire
        pts={[
          [28, 48],
          [60, 48],
        ]}
        head={false}
      />
      <Dot x={60} y={48} />
      <Wire
        pts={[
          [60, 48],
          [60, 22],
          [100, 22],
        ]}
      />
      <Wire
        pts={[
          [60, 48],
          [60, 76],
          [100, 76],
        ]}
      />
      <Box cx={124} cy={22} label="G₁" />
      <Box cx={124} cy={76} label="G₂" />
      <Wire
        pts={[
          [146, 22],
          [250, 22],
          [250, 38],
        ]}
      />
      <Wire
        pts={[
          [146, 76],
          [250, 76],
          [250, 58],
        ]}
      />
      <Sum cx={250} cy={48} signs={{ top: "+", bottom: "±" }} />
      <Wire
        pts={[
          [260, 48],
          [320, 48],
        ]}
      />
      <Sig x={334} y={52}>
        Y
      </Sig>
      <Wire
        pts={[
          [28, 128],
          [150, 128],
        ]}
      />
      <Box cx={200} cy={128} w={100} label="G₁ ± G₂" />
      <Wire
        pts={[
          [250, 128],
          [320, 128],
        ]}
      />
      <Sig x={14} y={132}>
        U
      </Sig>
      <Sig x={334} y={132}>
        Y
      </Sig>
    </BlockFigure>
  );
}

export function BlockFeedbackFigure() {
  return (
    <BlockFigure
      width={520}
      height={170}
      label="Lazo de realimentación y su equivalente"
      caption="Realimentación negativa: T = G/(1 + GH). Con realimentación positiva el signo del denominador es −."
    >
      <Sig x={14} y={52}>
        U
      </Sig>
      <Wire
        pts={[
          [28, 48],
          [78, 48],
        ]}
      />
      <Sum cx={88} cy={48} signs={{ left: "+", bottom: "∓" }} />
      <Wire
        pts={[
          [98, 48],
          [140, 48],
        ]}
      />
      <Sig x={118} y={40} size={12}>
        E
      </Sig>
      <Box cx={164} cy={48} label="G" />
      <Wire
        pts={[
          [186, 48],
          [300, 48],
        ]}
        head={false}
      />
      <Dot x={270} y={48} />
      <Wire
        pts={[
          [270, 48],
          [330, 48],
        ]}
      />
      <Sig x={344} y={52}>
        Y
      </Sig>
      <Wire
        pts={[
          [270, 48],
          [270, 92],
          [200, 92],
        ]}
      />
      <Box cx={176} cy={92} label="H" />
      <Wire
        pts={[
          [154, 92],
          [88, 92],
          [88, 60],
        ]}
      />
      <Wire
        pts={[
          [28, 146],
          [130, 146],
        ]}
      />
      <Box cx={190} cy={146} w={116} h={34} label="G / (1 ± GH)" />
      <Wire
        pts={[
          [248, 146],
          [330, 146],
        ]}
      />
      <Sig x={14} y={150}>
        U
      </Sig>
      <Sig x={344} y={150}>
        Y
      </Sig>
    </BlockFigure>
  );
}

/** Moving a pickoff point across a block. */
export function BlockPickoffMoveFigure() {
  return (
    <BlockFigure
      width={520}
      height={170}
      label="Mover un punto de ramificación a través de un bloque"
      caption="El punto de ramificación pasa de antes a después de G: la rama que sigue llevando X necesita un bloque 1/G."
    >
      {/* before */}
      <Sig x={14} y={32}>
        X
      </Sig>
      <Wire
        pts={[
          [28, 28],
          [60, 28],
        ]}
        head={false}
      />
      <Dot x={60} y={28} />
      <Wire
        pts={[
          [60, 28],
          [90, 28],
        ]}
      />
      <Box cx={116} cy={28} label="G" />
      <Wire
        pts={[
          [138, 28],
          [200, 28],
        ]}
      />
      <Sig x={214} y={32}>
        Y
      </Sig>
      <Wire
        pts={[
          [60, 28],
          [60, 62],
          [200, 62],
        ]}
      />
      <Sig x={214} y={66}>
        X
      </Sig>
      <Sig x={260} y={34} size={12}>
        ≡
      </Sig>
      {/* after */}
      <Sig x={14} y={112}>
        X
      </Sig>
      <Wire
        pts={[
          [28, 108],
          [60, 108],
        ]}
      />
      <Box cx={86} cy={108} label="G" />
      <Wire
        pts={[
          [108, 108],
          [140, 108],
        ]}
        head={false}
      />
      <Dot x={140} y={108} />
      <Wire
        pts={[
          [140, 108],
          [200, 108],
        ]}
      />
      <Sig x={214} y={112}>
        Y
      </Sig>
      <Wire
        pts={[
          [140, 108],
          [140, 142],
          [160, 142],
        ]}
      />
      <Box cx={186} cy={142} label="1/G" />
      <Wire
        pts={[
          [208, 142],
          [250, 142],
        ]}
      />
      <Sig x={264} y={146}>
        X
      </Sig>
    </BlockFigure>
  );
}

/** Moving a summing point across a block. */
export function BlockSummerMoveFigure() {
  return (
    <BlockFigure
      width={520}
      height={190}
      label="Mover un punto suma a través de un bloque"
      caption="El sumador pasa de antes a después de G: la entrada X₂ que se sumaba antes de G debe pasar ahora por otro G (hacia atrás sería 1/G)."
    >
      {/* before: Y = G (X1 + X2) */}
      <Sig x={14} y={32}>
        X₁
      </Sig>
      <Wire
        pts={[
          [30, 28],
          [78, 28],
        ]}
      />
      <Sum cx={88} cy={28} signs={{ top: "+", bottom: "+" }} />
      <Wire
        pts={[
          [98, 28],
          [118, 28],
        ]}
      />
      <Box cx={142} cy={28} label="G" />
      <Wire
        pts={[
          [164, 28],
          [226, 28],
        ]}
      />
      <Sig x={240} y={32}>
        Y
      </Sig>
      <Sig x={14} y={72}>
        X₂
      </Sig>
      <Wire
        pts={[
          [30, 68],
          [88, 68],
          [88, 40],
        ]}
      />
      <Sig x={290} y={34} size={12}>
        ≡
      </Sig>
      {/* after: Y = G X1 + G X2 */}
      <Sig x={14} y={122}>
        X₁
      </Sig>
      <Wire
        pts={[
          [30, 118],
          [62, 118],
        ]}
      />
      <Box cx={86} cy={118} label="G" />
      <Wire
        pts={[
          [108, 118],
          [166, 118],
        ]}
      />
      <Sum cx={176} cy={118} signs={{ top: "+", bottom: "+" }} />
      <Wire
        pts={[
          [186, 118],
          [226, 118],
        ]}
      />
      <Sig x={240} y={122}>
        Y
      </Sig>
      <Sig x={14} y={170}>
        X₂
      </Sig>
      <Wire
        pts={[
          [30, 166],
          [62, 166],
        ]}
      />
      <Box cx={86} cy={166} label="G" />
      <Wire
        pts={[
          [108, 166],
          [176, 166],
          [176, 130],
        ]}
      />
    </BlockFigure>
  );
}

// ── worked exercise 1 ───────────────────────────────────────────────────────

/** Original diagram of exercise 1 of the handout (paraphrased). */
export function BlockExercise1Original() {
  return (
    <BlockFigure
      width={520}
      height={230}
      label="Diagrama de bloques del ejercicio 1, forma original"
      caption="Diagrama original: dos lazos anidados (G₂ con H₂ y G₃ con H₃) y un lazo exterior."
    >
      <Sig x={14} y={72}>
        R
      </Sig>
      <Wire
        pts={[
          [28, 68],
          [66, 68],
        ]}
      />
      <Sum cx={76} cy={68} signs={{ left: "+", bottom: "−" }} />
      <Wire
        pts={[
          [86, 68],
          [112, 68],
        ]}
      />
      <Box cx={134} cy={68} w={40} label="G₁" />
      <Wire
        pts={[
          [154, 68],
          [176, 68],
        ]}
        head={false}
      />
      <Dot x={176} y={68} />
      <Wire
        pts={[
          [176, 68],
          [210, 68],
        ]}
      />
      <Sum cx={220} cy={68} signs={{ left: "+", bottom: "+" }} />
      <Wire
        pts={[
          [230, 68],
          [258, 68],
        ]}
      />
      <Box cx={280} cy={68} w={40} label="G₂" />
      <Wire
        pts={[
          [300, 68],
          [334, 68],
        ]}
        head={false}
      />
      <Dot x={334} y={68} />
      <Wire
        pts={[
          [334, 68],
          [392, 68],
        ]}
      />
      <Sum cx={402} cy={68} signs={{ top: "+", left: "+" }} />
      <Wire
        pts={[
          [412, 68],
          [470, 68],
        ]}
        head={false}
      />
      <Dot x={440} y={68} />
      <Wire
        pts={[
          [440, 68],
          [490, 68],
        ]}
      />
      <Sig x={502} y={72}>
        Y
      </Sig>
      {/* feed-forward from the dot after G1 to the last summer */}
      <Wire
        pts={[
          [176, 68],
          [176, 24],
          [402, 24],
          [402, 58],
        ]}
      />
      {/* H2 loop */}
      <Wire
        pts={[
          [334, 68],
          [334, 104],
          [304, 104],
        ]}
      />
      <Box cx={280} cy={104} w={40} label="H₂" />
      <Wire
        pts={[
          [260, 104],
          [220, 104],
          [220, 78],
        ]}
      />
      {/* outer return */}
      <Wire
        pts={[
          [440, 68],
          [440, 150],
          [412, 150],
        ]}
      />
      <Sum cx={402} cy={150} signs={{ left: "+", bottom: "+" }} />
      <Wire
        pts={[
          [392, 150],
          [328, 150],
        ]}
      />
      <Box cx={304} cy={150} w={40} label="G₃" />
      <Wire
        pts={[
          [284, 150],
          [236, 150],
        ]}
        head={false}
      />
      <Dot x={236} y={150} />
      <Wire
        pts={[
          [236, 150],
          [76, 150],
          [76, 78],
        ]}
      />
      <Wire
        pts={[
          [236, 150],
          [236, 196],
          [284, 196],
        ]}
        head={false}
      />
      <Box cx={304} cy={196} w={40} label="H₃" />
      <Wire
        pts={[
          [324, 196],
          [402, 196],
          [402, 162],
        ]}
      />
    </BlockFigure>
  );
}

/** Step 2 of exercise 1: the two inner loops are already blocks. */
export function BlockExercise1Reduced() {
  return (
    <BlockFigure
      width={520}
      height={190}
      label="Ejercicio 1 con los lazos interiores resueltos"
      caption="Con los dos lazos interiores resueltos queda un único lazo con dos bloques."
    >
      <Sig x={14} y={72}>
        R
      </Sig>
      <Wire
        pts={[
          [28, 68],
          [66, 68],
        ]}
      />
      <Sum cx={76} cy={68} signs={{ left: "+", bottom: "−" }} />
      <Wire
        pts={[
          [86, 68],
          [110, 68],
        ]}
      />
      <Box
        cx={228}
        cy={68}
        w={236}
        h={36}
        label="G₁ [1 + G₂/(1 − G₂H₂)]"
        size={13}
      />
      <Wire
        pts={[
          [346, 68],
          [440, 68],
        ]}
        head={false}
      />
      <Dot x={410} y={68} />
      <Wire
        pts={[
          [440, 68],
          [490, 68],
        ]}
      />
      <Sig x={502} y={72}>
        Y
      </Sig>
      <Wire
        pts={[
          [410, 68],
          [410, 140],
          [360, 140],
        ]}
      />
      <Box cx={228} cy={140} w={236} h={36} label="G₃ / (1 − G₃H₃)" />
      <Wire
        pts={[
          [110, 140],
          [76, 140],
          [76, 78],
        ]}
      />
    </BlockFigure>
  );
}

// ── circuits as block diagrams ──────────────────────────────────────────────

/** Series R-C: equations drawn as blocks (u − v_c) → 1/R → i → 1/(Cs) → v_c. */
export function BlockRCFigure() {
  return (
    <BlockFigure
      width={520}
      height={140}
      label="Diagrama de bloques de un circuito RC serie"
      caption="Ley de Kirchhoff de las tensiones (sumador), ley de Ohm (1/R) y el condensador como integrador (1/Cs)."
    >
      <Sig x={14} y={52}>
        u
      </Sig>
      <Wire
        pts={[
          [26, 48],
          [66, 48],
        ]}
      />
      <Sum cx={76} cy={48} signs={{ left: "+", bottom: "−" }} />
      <Wire
        pts={[
          [86, 48],
          [120, 48],
        ]}
      />
      <Box cx={146} cy={48} w={52} label="1/R" />
      <Wire
        pts={[
          [172, 48],
          [214, 48],
        ]}
      />
      <Sig x={192} y={40} size={12}>
        i
      </Sig>
      <Box cx={246} cy={48} w={62} label="1/(Cs)" />
      <Wire
        pts={[
          [277, 48],
          [330, 48],
        ]}
        head={false}
      />
      <Dot x={330} y={48} />
      <Wire
        pts={[
          [330, 48],
          [380, 48],
        ]}
      />
      <Sig x={394} y={52}>
        v_C
      </Sig>
      <Wire
        pts={[
          [330, 48],
          [330, 106],
          [76, 106],
          [76, 58],
        ]}
      />
      <Sig x={200} y={122} size={12}>
        realimentación unitaria de v_C
      </Sig>
    </BlockFigure>
  );
}

/** Series R-L-C: two integrators and the resistor in an inner loop. */
export function BlockRLCFigure() {
  return (
    <BlockFigure
      width={520}
      height={170}
      label="Diagrama de bloques de un circuito RLC serie"
      caption="L di/dt = u − R·i − v_C y C dv_C/dt = i: dos integradores, un lazo interior con R y uno exterior con v_C."
    >
      <Sig x={14} y={52}>
        u
      </Sig>
      <Wire
        pts={[
          [26, 48],
          [56, 48],
        ]}
      />
      <Sum cx={66} cy={48} signs={{ left: "+", top: "−", bottom: "−" }} />
      <Wire
        pts={[
          [76, 48],
          [112, 48],
        ]}
      />
      <Box cx={140} cy={48} w={56} label="1/(Ls)" />
      <Wire
        pts={[
          [168, 48],
          [270, 48],
        ]}
        head={false}
      />
      <Dot x={206} y={48} />
      <Wire
        pts={[
          [206, 48],
          [240, 48],
        ]}
      />
      <Box cx={266} cy={48} w={56} label="1/(Cs)" />
      <Wire
        pts={[
          [294, 48],
          [380, 48],
        ]}
        head={false}
      />
      <Dot x={340} y={48} />
      <Wire
        pts={[
          [340, 48],
          [390, 48],
        ]}
      />
      <Sig x={404} y={52}>
        v_C
      </Sig>
      <Sig x={206} y={38} size={12}>
        i
      </Sig>
      <Wire
        pts={[
          [206, 48],
          [206, 96],
          [172, 96],
        ]}
      />
      <Box cx={152} cy={96} w={40} label="R" />
      <Wire
        pts={[
          [132, 96],
          [30, 96],
          [30, 28],
          [66, 28],
          [66, 38],
        ]}
      />
      <Wire
        pts={[
          [340, 48],
          [340, 140],
          [66, 140],
          [66, 58],
        ]}
      />
    </BlockFigure>
  );
}
