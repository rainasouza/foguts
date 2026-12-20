import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { HISTORY_DAYS, useData } from '@/context/data';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { formatDuration, totalsByDay, weekdayShort } from '@/lib/stats';

export default function DataScreen() {
  const theme = useTheme();
  const wide = useIsWide();
  const { sessions, error } = useData();

  const month = totalsByDay(sessions ?? [], HISTORY_DAYS);
  const week = month.slice(-7);
  const today = week[week.length - 1];
  const weekTotal = week.reduce((sum, d) => sum + d.seconds, 0);
  const monthTotal = month.reduce((sum, d) => sum + d.seconds, 0);
  const activeDays = month.filter((d) => d.seconds > 0);
  const best = activeDays.reduce((a, d) => (d.seconds > a.seconds ? d : a), { seconds: 0, date: new Date() });
  const maxSeconds = Math.max(...week.map((d) => d.seconds), 25 * 60);

  return (
    <Screen title="Dados">
      {error && <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>}
      {!sessions && !error && <ActivityIndicator color={theme.plant} />}

      <View style={[styles.top, wide && styles.topWide]}>
        <View style={[styles.today, wide && styles.flex1, { backgroundColor: theme.highlight }]}>
          <ThemedText themeColor="textSecondary">Hoje você focou</ThemedText>
          <ThemedText style={styles.todayValue}>{formatDuration(today.seconds)}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {today.count === 0
              ? 'Nenhum ciclo completo ainda.'
              : `${today.count} ${today.count === 1 ? 'ciclo completo' : 'ciclos completos'}`}
          </ThemedText>
        </View>

        <View style={[styles.stats, wide && styles.flex1]}>
          <Stat value={formatDuration(monthTotal)} label="nos últimos 30 dias" />
          <Stat value={`${activeDays.length}`} label={activeDays.length === 1 ? 'dia com foco' : 'dias com foco'} />
          <Stat
            value={best.seconds > 0 ? formatDuration(best.seconds) : '—'}
            label={best.seconds > 0 ? `melhor dia (${weekdayShort(best.date)})` : 'melhor dia'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Últimos 7 dias</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {formatDuration(weekTotal)} no total
          </ThemedText>
        </View>

        <View style={styles.chart}>
          {week.map((d) => {
            const isToday = d.key === today.key;
            const minutes = Math.round(d.seconds / 60);
            return (
              <View
                key={d.key}
                style={styles.barColumn}
                accessible
                accessibilityLabel={`${weekdayShort(d.date)}: ${minutes} minutos`}>
                <ThemedText type="small" themeColor="textSecondary" style={styles.barValue}>
                  {minutes > 0 ? minutes : ''}
                </ThemedText>
                <View style={[styles.barArea, { backgroundColor: theme.backgroundElement }]}>
                  <View
                    style={[
                      styles.bar,
                      { height: `${(d.seconds / maxSeconds) * 100}%`, backgroundColor: isToday ? theme.plant : theme.rest },
                    ]}
                  />
                </View>
                <ThemedText type={isToday ? 'smallBold' : 'small'} themeColor={isToday ? 'text' : 'textSecondary'}>
                  {weekdayShort(d.date)}
                </ThemedText>
              </View>
            );
          })}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Minutos focados por dia.
        </ThemedText>
      </View>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  top: { gap: Spacing.four },
  topWide: { flexDirection: 'row', alignItems: 'stretch' },
  today: { borderRadius: Radius.large, padding: Spacing.four, gap: Spacing.one },
  todayValue: { fontFamily: Fonts.extrabold, fontSize: 52, lineHeight: 58, letterSpacing: -1.5 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three, alignSelf: 'stretch', alignItems: 'flex-start' },
  stat: { flex: 1, gap: Spacing.half },
  statValue: { fontFamily: Fonts.bold, fontSize: 22, lineHeight: 28 },
  section: { gap: Spacing.three },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  chart: { flexDirection: 'row', height: 180, gap: Spacing.two },
  barColumn: { flex: 1, alignItems: 'center', gap: Spacing.one },
  barValue: { fontSize: 12, lineHeight: 16 },
  barArea: { flex: 1, width: '100%', justifyContent: 'flex-end', borderRadius: Radius.small, overflow: 'hidden' },
  bar: { width: '100%', borderRadius: Radius.small },
});
