import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'subtitle' | 'small' | 'smallBold' | 'link';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  default: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20 },
  smallBold: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
  title: { fontFamily: Fonts.extrabold, fontSize: 44, lineHeight: 48, letterSpacing: -1 },
  subtitle: { fontFamily: Fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  link: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 22 },
});
