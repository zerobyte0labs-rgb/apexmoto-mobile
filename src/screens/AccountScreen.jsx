import { StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, fonts, radius } from '../theme';

const minutesLeft = (expiresAt) => (expiresAt ? Math.max(0, Math.round((expiresAt - Date.now()) / 60000)) : null);

export default function AccountScreen() {
  const { user, expiresAt, logout } = useAuth();
  const { count } = useCart();
  const left = minutesLeft(expiresAt);
  return (
    <View style={styles.screen}>
      <View style={styles.avatar}><Text style={styles.initial}>{(user?.name || '?').trim().charAt(0).toUpperCase()}</Text></View>
      <Text style={styles.name} testID="account-name">{user?.name}</Text>
      <Text style={styles.email} testID="account-email">{user?.email}</Text>

      <View style={styles.card}>
        <Row label="Items in cart" value={String(count)} />
        <Row label="Session" value={left === null ? 'Active' : left > 0 ? `Expires in about ${left} min` : 'Expiring'} />
        <Row label="Server" value={API_URL} small />
      </View>

      <Button title="Log out" variant="ghost" size="lg" onPress={logout} testID="logout" style={styles.logout} />
    </View>
  );
}

function Row({ label, value, small }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, small && styles.small]} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black, padding: 24, alignItems: 'center' },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  initial: { color: '#fff', fontFamily: fonts.headXL, fontSize: 40 },
  name: { color: colors.white, fontFamily: fonts.head, fontSize: 30, marginTop: 12 },
  email: { color: colors.mute, fontFamily: fonts.body, fontSize: 16, marginBottom: 22 },
  card: { alignSelf: 'stretch', backgroundColor: colors.char, borderWidth: 1, borderColor: colors.line, borderRadius: radius, paddingHorizontal: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowLabel: { color: colors.mute, fontFamily: fonts.medium, fontSize: 15 },
  rowValue: { color: colors.white, fontFamily: fonts.body, fontSize: 15, flexShrink: 1, textAlign: 'right' },
  small: { fontSize: 12 },
  logout: { alignSelf: 'stretch', marginTop: 28 },
});
