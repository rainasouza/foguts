import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { HISTORY_DAYS, useData } from '@/context/data';
import { useTheme } from '@/hooks/use-theme';
import { formatDayLabel, formatDuration, formatTime, groupByDay } from '@/lib/stats';

export default function HistoryScreen() {
  const theme = useTheme();
  const { sessions, error } = useData();
  const days = groupByDay(sessions ?? []);

  return (
    <Screen title="Histórico">
      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      {!sessions && !error && <ActivityIndicator color={theme.plant} />}

      {sessions && days.length === 0 && (
        <ThemedText themeColor="textSecondary">
          Seus focos dos últimos {HISTORY_DAYS} dias aparecem aqui. Comece um na aba Início. 🌱
        </ThemedText>
      )}

      {days.map((day) => (
        <View key={day.key} style={styles.day}>
          <View style={styles.dayHeader}>
            <ThemedText type="smallBold">{formatDayLabel(day.date)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatDuration(day.seconds)}
            </ThemedText>
          </View>
          {day.sessions.map((s) => (
            <View key={s.id} style={[styles.row, { borderBottomColor: theme.backgroundSelected }]}>
              <View style={[styles.marker, { backgroundColor: s.completed ? theme.plant : theme.backgroundSelected }]} />
              <ThemedText style={styles.time}>{formatTime(s.startedAt)}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.duration}>
                {formatDuration(s.durationSec)}
                {s.completed ? '' : ' · encerrado antes'}
              </ThemedText>
            </View>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  day: { gap: Spacing.one },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: Spacing.one },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  marker: { width: 8, height: 8, borderRadius: 4 },
  time: { fontFamily: Fonts.semibold, minWidth: 48 },
  duration: { flex: 1, textAlign: 'right' },
});
