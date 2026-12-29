import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { colors, fonts } from '../theme';
import { validateLogin } from '../utils/validation';
import AuthLayout from './AuthLayout';

export default function LoginScreen({ navigation }) {
  const { login, notice } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    const found = validateLogin(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await login(form); // on success the navigator switches to the shop automatically
    } catch (e) {
      if (mounted.current) setFormError(e.message);
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Sign in to see the motorcycles.">
      {!!notice && !formError && <Text style={styles.notice} testID="session-notice">{notice}</Text>}
      {!!formError && <Text style={styles.error} accessibilityRole="alert" testID="form-error">{formError}</Text>}
      <TextField label="Email" testID="login-email" value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
      <TextField label="Password" testID="login-password" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={submit} />
      <Button title="Log in" size="lg" onPress={submit} loading={busy} testID="login-submit" />
      <View style={styles.switchRow}>
        <Text style={styles.muted}>New here? </Text>
        <Pressable onPress={() => navigation.navigate('Register')} accessibilityRole="link" testID="go-register" hitSlop={8}>
          <Text style={styles.link}>Create an account</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.error, fontFamily: fonts.medium, fontSize: 14, marginBottom: 14, backgroundColor: 'rgba(224,22,29,0.12)', borderWidth: 1, borderColor: colors.red, borderRadius: 6, padding: 10 },
  notice: { color: colors.warn, fontFamily: fonts.medium, fontSize: 14, marginBottom: 14, borderWidth: 1, borderColor: colors.warn, borderRadius: 6, padding: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  muted: { color: colors.mute, fontFamily: fonts.body, fontSize: 15 },
  link: { color: colors.white, fontFamily: fonts.semi, fontSize: 15, textDecorationLine: 'underline' },
});
