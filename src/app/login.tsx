import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Sprout } from '@/components/sprout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { authErrorMessage, useAuth } from '@/context/auth';
import { useTheme } from '@/hooks/use-theme';

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function handleSubmit() {
    if (!email || !password) return;
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signIn') await signIn(email.trim(), password);
      else await signUp(email.trim(), password);
      // Se deu certo, o _layout percebe o login e troca de tela sozinho.
    } catch (e) {
      setMessage({ text: authErrorMessage(e), error: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    if (!email.trim()) {
      setMessage({ text: 'Digite seu e-mail no campo acima para receber o link.', error: true });
      return;
    }
    try {
      await resetPassword(email.trim());
      setMessage({ text: 'Link enviado. Confira sua caixa de entrada.', error: false });
    } catch (e) {
      setMessage({ text: authErrorMessage(e), error: true });
    }
  }

  const inputStyle = [
    styles.input,
    { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.backgroundSelected },
  ];

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.form}>
              <View style={styles.brand}>
                <Sprout progress={1} size={120} />
                <ThemedText type="title" style={{ color: theme.primary }}>
                  Foguts
                </ThemedText>
                <ThemedText style={styles.tagline}>Focus. Be productive. Grow.</ThemedText>
                <ThemedText themeColor="textSecondary">Um pouco de progresso todo dia.</ThemedText>
              </View>

              <View style={styles.fields}>
                <TextInput
                  style={inputStyle}
                  placeholder="E-mail"
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  accessibilityLabel="E-mail"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={inputStyle}
                  placeholder={mode === 'signUp' ? 'Senha (mínimo 6 caracteres)' : 'Senha'}
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry
                  autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                  accessibilityLabel="Senha"
                  value={password}
                  onChangeText={setPassword}
                  onSubmitEditing={handleSubmit}
                />
              </View>

              {message && (
                <ThemedText type="small" style={{ color: message.error ? theme.danger : theme.primary }}>
                  {message.text}
                </ThemedText>
              )}

              <Button
                title={mode === 'signIn' ? 'Entrar' : 'Criar conta'}
                onPress={handleSubmit}
                loading={busy}
                disabled={!email || !password}
              />

              <View style={styles.links}>
                <Button
                  variant="ghost"
                  title={mode === 'signIn' ? 'Criar uma conta' : 'Já tenho conta'}
                  onPress={() => {
                    setMode(mode === 'signIn' ? 'signUp' : 'signIn');
                    setMessage(null);
                  }}
                />
                {mode === 'signIn' && <Button variant="ghost" title="Esqueci a senha" onPress={handleReset} />}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.four },
  form: { width: '100%', maxWidth: 380, gap: Spacing.three },
  brand: { alignItems: 'center', gap: Spacing.one, marginBottom: Spacing.four },
  tagline: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 24, marginTop: Spacing.one },
  fields: { gap: Spacing.two },
  input: {
    height: 52,
    borderRadius: Radius.small,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    fontFamily: Fonts.regular,
  },
  links: { flexDirection: 'row', justifyContent: 'space-between' },
});
