import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Panel } from '@/components/ui/Panel';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthProvider';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

type AuthMode = 'sign-in' | 'sign-up';
type Feedback = { message: string; kind: 'error' | 'success' };

export default function LoginScreen() {
  const { isLoading, sessionError } = useAuth();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function submit() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setFeedback({ message: 'Enter your email and password.', kind: 'error' });
      return;
    }
    if (mode === 'sign-up' && password.length < 6) {
      setFeedback({ message: 'Your password must be at least 6 characters.', kind: 'error' });
      return;
    }
    if (mode === 'sign-up' && password !== confirmPassword) {
      setFeedback({ message: 'Your passwords do not match.', kind: 'error' });
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);
    try {
      if (mode === 'sign-in') {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) setFeedback({ message: error.message, kind: 'error' });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
        });
        if (error) {
          setFeedback({ message: error.message, kind: 'error' });
        } else if (!data.session) {
          setFeedback({
            message: 'Account created. Check your email to confirm your address, then sign in.',
            kind: 'success',
          });
          setMode('sign-in');
          setPassword('');
          setConfirmPassword('');
        }
      }
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : 'Authentication could not be completed.',
        kind: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <Screen scroll={false}>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.loadingText}>Restoring your session…</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.brand}>
        <Text style={styles.eyebrow}>WEDDINGVAULT</Text>
        <Text style={styles.title}>
          {mode === 'sign-in' ? 'Welcome back' : 'Create your account'}
        </Text>
        <Text style={styles.subtitle}>
          {mode === 'sign-in'
            ? 'Sign in to continue planning your celebration.'
            : 'Start building your wedding workspace.'}
        </Text>
      </View>

      <Panel>
        {!isSupabaseConfigured ? (
          <Text accessibilityRole="alert" style={styles.error}>
            Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to your
            .env file, then restart Expo.
          </Text>
        ) : null}
        {sessionError ? (
          <Text accessibilityRole="alert" style={styles.error}>{sessionError}</Text>
        ) : null}
        {feedback ? (
          <Text
            accessibilityRole={feedback.kind === 'error' ? 'alert' : 'text'}
            style={feedback.kind === 'error' ? styles.error : styles.success}>
            {feedback.message}
          </Text>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textContentType="emailAddress"
            value={email}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            onChangeText={setPassword}
            onSubmitEditing={submit}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textMuted}
            returnKeyType={mode === 'sign-in' ? 'done' : 'next'}
            secureTextEntry
            style={styles.input}
            textContentType={mode === 'sign-in' ? 'password' : 'newPassword'}
            value={password}
          />
        </View>
        {mode === 'sign-up' ? (
          <View style={styles.field}>
            <Text style={styles.label}>Confirm password</Text>
            <TextInput
              accessibilityLabel="Confirm password"
              autoCapitalize="none"
              onChangeText={setConfirmPassword}
              onSubmitEditing={submit}
              placeholder="Re-enter your password"
              placeholderTextColor={colors.textMuted}
              returnKeyType="done"
              secureTextEntry
              style={styles.input}
              textContentType="newPassword"
              value={confirmPassword}
            />
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={!isSupabaseConfigured || isSubmitting}
          onPress={submit}
          style={({ pressed }) => [
            styles.primaryButton,
            (pressed || isSubmitting || !isSupabaseConfigured) && styles.buttonMuted,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {mode === 'sign-in' ? 'Sign in' : 'Create account'}
            </Text>
          )}
        </Pressable>

        <View style={styles.modeRow}>
          <Text style={styles.modeText}>
            {mode === 'sign-in' ? 'New to WeddingVault?' : 'Already have an account?'}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => {
              setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
              setFeedback(null);
            }}>
            <Text style={styles.modeLink}>
              {mode === 'sign-in' ? 'Create account' : 'Sign in'}
            </Text>
          </Pressable>
        </View>
      </Panel>
      <Text style={styles.footer}>Your plans stay private and yours.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    gap: spacing.sm,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.sm,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  field: {
    gap: 8,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.background,
    fontSize: 14,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  buttonMuted: {
    opacity: 0.65,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 5,
  },
  modeText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  modeLink: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    color: '#9B2C31',
    fontSize: 12,
    lineHeight: 18,
  },
  success: {
    color: colors.success,
    fontSize: 12,
    lineHeight: 18,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  footer: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
