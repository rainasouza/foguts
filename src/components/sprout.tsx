/** Muda que cresce com o progresso (0 → semente, 1 → flor aberta). */
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  progress: number;
  size?: number;
  color?: string;
};

const BASE_Y = 186; // linha da terra
const MAX_STEM = 132; // altura máxima do caule
const STEM_START = 0.08; // até aqui, só a semente

/** Folhas: altura no caule (0–1), lado e tamanho. */
const LEAVES = [
  { at: 0.28, side: 1, scale: 0.8 },
  { at: 0.46, side: -1, scale: 0.95 },
  { at: 0.64, side: 1, scale: 1.05 },
  { at: 0.8, side: -1, scale: 0.9 },
];

/** Folha apontando para a direita, com a base em (0,0). */
const LEAF = 'M0 0 C 8 -15, 30 -19, 46 -8 C 32 4, 12 6, 0 0 Z';
const LEAF_VEIN = 'M2 -1 C 14 -6, 26 -8, 40 -8';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Sprout({ progress, size = 220, color }: Props) {
  const theme = useTheme();
  const plant = color ?? theme.plant;
  const p = clamp(progress);

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 200 210"
      accessibilityRole="image"
      accessibilityLabel={`Planta ${Math.round(p * 100)}% crescida`}>
      <Ellipse cx={100} cy={BASE_Y + 6} rx={64} ry={9} fill={theme.soil} />
      {/* "sombra" da planta crescida: mostra o que vai crescer */}
      {p < 1 && <Plant progress={1} color={theme.soil} petals={theme.soil} vein={theme.background} opacity={0.55} />}
      <Plant progress={p} color={plant} petals={theme.flower} vein={theme.background} />
    </Svg>
  );
}

function Plant({
  progress: p,
  color: plant,
  petals,
  vein,
  opacity = 1,
}: {
  progress: number;
  color: string;
  petals: string;
  vein: string;
  opacity?: number;
}) {

  // O caule cresce de STEM_START até 0.92; o resto é a flor abrindo.
  const stemT = clamp((p - STEM_START) / (0.92 - STEM_START));
  const stemH = MAX_STEM * stemT;
  const topY = BASE_Y - stemH;
  const stem = `M100 ${BASE_Y} C 96 ${BASE_Y - stemH * 0.35}, 106 ${BASE_Y - stemH * 0.7}, 100 ${topY}`;

  const bloom = clamp((p - 0.92) / 0.08);
  const seedOpacity = 1 - clamp(stemT * 4);

  return (
    <G opacity={opacity}>
      <Ellipse cx={100} cy={BASE_Y - 2} rx={9} ry={6.5} fill={plant} opacity={0.35 + seedOpacity * 0.65} />

      {stemT > 0 && (
        <G>
          <Path d={stem} stroke={plant} strokeWidth={5} strokeLinecap="round" fill="none" />

          {LEAVES.map((leaf, i) => {
            const y = BASE_Y - MAX_STEM * leaf.at;
            // a folha abre logo depois que o caule passa por ela
            const grow = clamp((stemT - leaf.at) / 0.14);
            if (grow <= 0) return null;
            const s = leaf.scale * (0.25 + 0.75 * grow);
            const angle = leaf.side === 1 ? -18 : 198;
            return (
              <G key={i} transform={`translate(${100 + leaf.side * 1.5} ${y}) rotate(${angle}) scale(${s} ${s * leaf.side})`}>
                <Path d={LEAF} fill={plant} />
                <Path d={LEAF_VEIN} stroke={vein} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.55} />
              </G>
            );
          })}

          {/* broto no topo enquanto cresce; vira flor no fim */}
          {bloom <= 0 ? (
            <Ellipse cx={100} cy={topY - 3} rx={5} ry={7} fill={plant} />
          ) : (
            <G transform={`translate(100 ${topY - 6}) scale(${0.4 + 0.6 * bloom})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <Ellipse key={a} cx={0} cy={-11} rx={7} ry={11} fill={petals} stroke={plant} strokeWidth={1.5} transform={`rotate(${a})`} />
              ))}
              <Circle r={6} fill={plant} />
            </G>
          )}
        </G>
      )}
    </G>
  );
}
