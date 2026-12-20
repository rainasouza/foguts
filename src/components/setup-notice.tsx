import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export function SetupNotice() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Falta configurar o Firebase</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        Copie o arquivo <ThemedText type="smallBold">.env.example</ThemedText> para{' '}
        <ThemedText type="smallBold">.env</ThemedText>, preencha com as chaves do seu projeto Firebase e
        reinicie o <ThemedText type="smallBold">npm run web</ThemedText>. O passo a passo está no README.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four, gap: Spacing.three },
  text: { maxWidth: 480, textAlign: 'center' },
});
