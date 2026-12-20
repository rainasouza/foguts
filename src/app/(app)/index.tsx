import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Sprout } from '@/components/sprout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useData } from '@/context/data';
import { usePomodoro } from '@/hooks/use-pomodoro';
import { useTheme } from '@/hooks/use-theme';
import { dayKey, formatDuration } from '@/lib/stats';
import { FOCUS_PER_LONG_BREAK, formatClock, MODE_LABEL, type Mode } from '@/lib/timer';

const MODES: Mode[] = ['focus', 'shortBreak', 'longBreak'];

export default function TimerScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const p = usePomodoro(user?.uid);
  const { timer } = p;
  const { sessions, profile } = useData();
  const todayKey = dayKey(new Date());
  const todaySec = (sessions ?? []).filter((s) => dayKey(s.startedAt) === todayKey).reduce((sum, s) => sum + s.durationSec, 0);

  const isFocus = timer.mode === 'focus';
  const clock = formatClock(p.remainingMs);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.title = timer.status === 'idle' ? 'Foguts' : `${clock} · ${MODE_LABEL[timer.mode]}`;
  }, [clock, timer.status, timer.mode]);

  const cycleInSet = (p.focusCount % FOCUS_PER_LONG_BREAK) + (isFocus ? 1 : 0);
  // No foco a planta cresce com o tempo; na pausa ela descansa já crescida.
  const plantProgress = isFocus ? p.progress : 1;

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.page}>
          <View style={styles.header}>
            <ThemedText style={[styles.wordmark, { color: theme.primary }]}>Foguts</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Hoje: {formatDuration(todaySec)} de {formatDuration(profile.dailyGoalMin * 60)}
            </ThemedText>
          </View>

          <View style={styles.center}>
            <View
              accessibilityRole="tablist"
              style={[styles.modes, { backgroundColor: theme.backgroundElement }]}>
              {MODES.map((m) => {
                const active = timer.mode === m;
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active, disabled: timer.status !== 'idle' }}
                    onPress={() => p.selectMode(m)}
                    disabled={timer.status !== 'idle'}
                    style={[styles.modeChip, active && { backgroundColor: theme.background }]}>
                    <ThemedText type={active ? 'smallBold' : 'small'} themeColor={active ? 'text' : 'textSecondary'}>
                      {MODE_LABEL[m]}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <Sprout progress={plantProgress} color={isFocus ? theme.plant : theme.rest} size={240} />

            <Clock value={clock} color={theme.text} />

            <ThemedText themeColor="textSecondary">
              {isFocus
                ? `Foco ${cycleInSet} de ${FOCUS_PER_LONG_BREAK}`
                : timer.mode === 'longBreak'
                  ? 'Pausa longa. Você merece.'
                  : 'Respire um pouco.'}
            </ThemedText>

            <View style={styles.controls}>
              {timer.status === 'running' ? (
                <Button title="Pausar" onPress={p.pause} style={styles.mainButton} />
              ) : (
                <Button
                  title={timer.status === 'paused' ? 'Continuar' : isFocus ? 'Começar foco' : 'Começar pausa'}
                  onPress={p.start}
                  style={styles.mainButton}
                />
              )}
              {timer.status !== 'idle' && <Button variant="secondary" title="Encerrar" onPress={p.stop} />}
              {timer.status === 'idle' && !isFocus && <Button variant="secondary" title="Pular pausa" onPress={p.skip} />}
            </View>

            {p.saveError && (
              <ThemedText type="small" style={{ color: theme.danger }}>
                {p.saveError}
              </ThemedText>
            )}
          </View>

          <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
            {timer.status === 'idle'
              ? 'Deixe o Foguts aberto para ouvir o aviso no fim do ciclo.'
              : 'Encerrou antes? Focos com mais de 1 minuto entram no histórico.'}
          </ThemedText>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

/**
 * Relógio com largura fixa por dígito: os números não "dançam"
 * quando mudam (a fonte tem dígitos de larguras diferentes).
 */
function Clock({ value, color }: { value: string; color: string }) {
  return (
    <View style={styles.clock} accessibilityRole="timer" accessibilityLabel={value} accessible>
      {value.split('').map((ch, i) => (
        <Text key={i} style={[styles.clockChar, ch === ':' ? styles.clockColon : styles.clockDigit, { color }]}>
          {ch}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { fontFamily: Fonts.extrabold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  modes: { flexDirection: 'row', borderRadius: Radius.pill, padding: Spacing.one },
  modeChip: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Radius.pill },
  clock: { flexDirection: 'row', marginTop: -Spacing.three },
  clockChar: { fontFamily: Fonts.extrabold, fontSize: 80, lineHeight: 88, textAlign: 'center', letterSpacing: -2 },
  clockDigit: { width: 50 },
  clockColon: { width: 24 },
  controls: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.two },
  mainButton: { minWidth: 172 },
  hint: { textAlign: 'center' },
});
