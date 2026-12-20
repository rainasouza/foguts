import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Sprout } from '@/components/sprout';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { HISTORY_DAYS, useData } from '@/context/data';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { GOAL_OPTIONS_MIN, setDailyGoal } from '@/lib/profile';
import { formatDuration, goalStreak, totalsByDay, weekdayShort } from '@/lib/stats';

export default function GoalsScreen() {
  const theme = useTheme();
  const wide = useIsWide();
  const { user } = useAuth();
  const { sessions, profile } = useData();
  const [saveError, setSaveError] = useState<string | null>(null);

  const goalSec = profile.dailyGoalMin * 60;
  const month = totalsByDay(sessions ?? [], HISTORY_DAYS);
  const week = month.slice(-7);
  const today = week[week.length - 1];
  const progress = Math.min(1, today.seconds / goalSec);
  const remaining = Math.max(0, goalSec - today.seconds);
  const streak = goalStreak(month, goalSec);
  const metThisWeek = week.filter((d) => d.seconds >= goalSec).length;

  async function chooseGoal(min: number) {
    if (!user) return;
    try {
      setSaveError(null);
      await setDailyGoal(user.uid, min);
    } catch {
      setSaveError('Não foi possível salvar a meta. Verifique a conexão e tente de novo.');
    }
  }

  return (
    <Screen title="Metas">
      <View style={[styles.hero, wide && styles.heroWide]}>
        <Sprout progress={progress} size={wide ? 200 : 168} />
        <View style={styles.heroText}>
          <ThemedText style={styles.heroValue}>
            {formatDuration(today.seconds)}
            <ThemedText style={[styles.heroGoal, { color: theme.textSecondary }]}>
              {' '}de {formatDuration(goalSec)}
            </ThemedText>
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            {remaining === 0
              ? 'Meta de hoje cumprida. Sua planta floresceu.'
              : `Faltam ${formatDuration(remaining)} para a meta de hoje.`}
          </ThemedText>
          <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
            <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: theme.plant }]} />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Esta semana</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {streak > 0 ? `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}` : `${metThisWeek} de 7 dias`}
          </ThemedText>
        </View>
        <View style={styles.week}>
          {week.map((d) => {
            const met = d.seconds >= goalSec;
            const isToday = d.key === today.key;
            return (
              <View
                key={d.key}
                style={styles.day}
                accessible
                accessibilityLabel={`${weekdayShort(d.date)}: ${met ? 'meta cumprida' : 'meta não cumprida'}`}>
                <View
                  style={[
                    styles.dot,
                    { borderColor: met ? theme.plant : theme.backgroundSelected },
                    met && { backgroundColor: theme.plant },
                    isToday && !met && { borderColor: theme.plant, borderStyle: 'dashed' },
                  ]}
                />
                <ThemedText type={isToday ? 'smallBold' : 'small'} themeColor={isToday ? 'text' : 'textSecondary'}>
                  {weekdayShort(d.date)}
                </ThemedText>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold">Meta diária de foco</ThemedText>
        <View style={styles.options} accessibilityRole="radiogroup">
          {GOAL_OPTIONS_MIN.map((min) => {
            const active = profile.dailyGoalMin === min;
            return (
              <Pressable
                key={min}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => chooseGoal(min)}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: active ? theme.primary : theme.backgroundElement },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="smallBold" style={{ color: active ? theme.onPrimary : theme.text }}>
                  {formatDuration(min * 60)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Um foco completo tem 25 minutos. {Math.ceil(profile.dailyGoalMin / 25)}{' '}
          {Math.ceil(profile.dailyGoalMin / 25) === 1 ? 'ciclo' : 'ciclos'} por dia cumprem sua meta.
        </ThemedText>
        {saveError && (
          <ThemedText type="small" style={{ color: theme.danger }}>
            {saveError}
          </ThemedText>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.three },
  heroWide: { flexDirection: 'row', gap: Spacing.five },
  heroText: { alignSelf: 'stretch', flexShrink: 1, flexGrow: 1, gap: Spacing.two, justifyContent: 'center' },
  heroValue: { fontFamily: Fonts.extrabold, fontSize: 40, lineHeight: 46, letterSpacing: -1 },
  heroGoal: { fontFamily: Fonts.semibold, fontSize: 20 },
  track: { height: 10, borderRadius: Radius.pill, overflow: 'hidden', marginTop: Spacing.one },
  fill: { height: '100%', borderRadius: Radius.pill },
  section: { gap: Spacing.three },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: Spacing.one },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 2 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  option: { paddingVertical: Spacing.two + 2, paddingHorizontal: Spacing.three + 2, borderRadius: Radius.pill, minWidth: 72, alignItems: 'center' },
  pressed: { opacity: 0.8 },
});
