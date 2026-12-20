/**
 * Aviso de fim de ciclo — versão NATIVA (iOS/Android).
 *
 * Fase 1 é só web, então aqui fica um aviso simples com vibração.
 * Fase 2: usar `expo-notifications` para agendar uma notificação local
 * no horário `endsAt` — ela dispara mesmo com o app fechado.
 */
import { Vibration } from 'react-native';

export async function requestAlertPermission() {}

export function notifyCycleEnd(_title: string, _body: string) {
  Vibration.vibrate([0, 200, 100, 200]);
}
