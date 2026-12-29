import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { colors, fonts } from '../theme';
import { validateRegister } from '../utils/validation';
import AuthLayout from './AuthLayout';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    const found = validateRegister(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await register(form); // POST /auth/register, then POST /auth/login to get the JWT
    } catch (e) {
      if (mounted.current) setFormError(e.message);
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join Apex Moto to browse and build your cart.">
      {!!formError && <Text style={styles.error} accessibilityRole="alert" testID="form-error">{formError}</Text>}
      <TextField label="Full name" testID="register-name" value={form.name} onChangeText={set('name')} error={errors.name} autoCapitalize="words" autoComplete="name" textContentType="name" returnKeyType="next" />
      <TextField label="Email" testID="register-email" value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
      <TextField label="Password" testID="register-password" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoComplete="new-password" textContentType="newPassword" returnKeyType="go" onSubmitEditing={submit} />
      <Button title="Create account" size="lg" onPress={submit} loading={busy} testID="register-submit" />
      <View style={styles.switchRow}>
        <Text style={styles.muted}>Already registered? </Text>
        <Pressable onPress={() => navigation.navigate('Login')} accessibilityRole="link" testID="go-login" hitSlop={8}>
          <Text style={styles.link}>Log in</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.error, fontFamily: fonts.medium, fontSize: 14, marginBottom: 14, backgroundColor: 'rgba(224,22,29,0.12)', borderWidth: 1, borderColor: colors.red, borderRadius: 6, padding: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  muted: { color: colors.mute, fontFamily: fonts.body, fontSize: 15 },
  link: { color: colors.white, fontFamily: fonts.semi, fontSize: 15, textDecorationLine: 'underline' },
});
