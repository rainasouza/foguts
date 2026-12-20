import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useData } from '@/context/data';
import { useTheme } from '@/hooks/use-theme';
import { requestAlertPermission } from '@/lib/alert';
import { formatDuration } from '@/lib/stats';
import { DURATIONS_MIN, FOCUS_PER_LONG_BREAK } from '@/lib/timer';

function notificationStatus(): 'granted' | 'denied' | 'default' | 'unsupported' {
  if (Platform.OS !== 'web' || typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

const NOTIFICATION_TEXT = {
  granted: 'Ativadas. Você recebe um aviso no fim de cada ciclo.',
  denied: 'Bloqueadas no navegador. Libere nas configurações do site para receber avisos.',
  default: 'Receba um aviso quando o foco ou a pausa terminar.',
  unsupported: 'Este navegador não permite notificações.',
};

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const { profile } = useData();
  const [notif, setNotif] = useState(notificationStatus);

  const initial = (user?.email ?? '?').charAt(0).toUpperCase();

  return (
    <Screen title="Perfil">
      <View style={styles.account}>
        <View style={[styles.avatar, { backgroundColor: theme.plant }]}>
          <ThemedText style={[styles.avatarText, { color: theme.background }]}>{initial}</ThemedText>
        </View>
        <View style={styles.flex1}>
          <ThemedText style={styles.email} numberOfLines={1}>
            {user?.email}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Meta diária: {formatDuration(profile.dailyGoalMin * 60)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold">Configurações</ThemedText>

        <Setting
          title="Notificações"
          description={NOTIFICATION_TEXT[notif]}
          action={
            notif === 'default' ? (
              <Button
                variant="secondary"
                title="Ativar"
                onPress={async () => {
                  await requestAlertPermission();
                  setNotif(notificationStatus());
                }}
              />
            ) : null
          }
        />

        <Setting
          title="Ciclos"
          description={`Foco de ${DURATIONS_MIN.focus} min, pausa curta de ${DURATIONS_MIN.shortBreak} min e pausa longa de ${DURATIONS_MIN.longBreak} min a cada ${FOCUS_PER_LONG_BREAK} focos.`}
        />

        <Setting title="Meta diária" description="Altere na aba Metas." />
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold">Sobre</ThemedText>
        <ThemedText themeColor="textSecondary">
          Foguts — Focus. Be productive. Grow.{'\n'}Um pouco de progresso todo dia.
        </ThemedText>
      </View>

      <Button variant="secondary" title="Sair da conta" onPress={signOut} style={styles.signOut} />
    </Screen>
  );
}

function Setting({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.setting, { borderBottomColor: theme.backgroundSelected }]}>
      <View style={styles.flex1}>
        <ThemedText style={styles.settingTitle}>{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {description}
        </ThemedText>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  account: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: Fonts.extrabold, fontSize: 24, lineHeight: 30 },
  email: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 24 },
  section: { gap: Spacing.two },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingTitle: { fontFamily: Fonts.medium },
  signOut: { alignSelf: 'flex-start', borderRadius: Radius.pill },
});
