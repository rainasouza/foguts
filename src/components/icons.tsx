import Svg, { Circle, Path } from 'react-native-svg';

export type IconName = 'home' | 'data' | 'goals' | 'history' | 'profile';

export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  const stroke = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path d="M3 10.5 12 3l9 7.5" {...stroke} />
          <Path d="M5 9v11h14V9" {...stroke} />
          <Path d="M10 20v-6h4v6" {...stroke} />
        </>
      )}
      {name === 'data' && (
        <>
          <Path d="M6 20v-5" {...stroke} />
          <Path d="M12 20V10" {...stroke} />
          <Path d="M18 20V4" {...stroke} />
        </>
      )}
      {name === 'goals' && (
        <>
          <Path d="M12 21v-9" {...stroke} />
          <Path d="M12 12c0-4 2.5-6.5 7-6.5 0 4.5-2.5 7-7 6.5Z" {...stroke} />
          <Path d="M12 14.5c-.5-3.5-2.5-5.5-6.5-5.5 0 4 2 6 6.5 5.5Z" {...stroke} />
        </>
      )}
      {name === 'history' && (
        <>
          <Path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" {...stroke} />
          <Path d="M3 4v4h4" {...stroke} />
          <Path d="M12 8v4l3 2" {...stroke} />
        </>
      )}
      {name === 'profile' && (
        <>
          <Circle cx={12} cy={8} r={4} {...stroke} />
          <Path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" {...stroke} />
        </>
      )}
    </Svg>
  );
}
