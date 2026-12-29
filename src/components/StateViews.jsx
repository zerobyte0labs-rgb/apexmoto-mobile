import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';
import Button from './Button';

export function LoadingView({ label = 'Loading…' }) {
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.red} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

// Shown when a request fails. The message is already user-friendly (see api/client.js).
export function ErrorView({ error, title = 'Something went wrong', onRetry }) {
  const offline = error?.kind === 'network' || error?.kind === 'timeout';
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Ionicons name={offline ? 'cloud-offline-outline' : 'alert-circle-outline'} size={54} color={colors.red2} />
      <Text style={styles.title}>{offline ? 'Cannot reach the server' : title}</Text>
      <Text style={styles.text}>{error?.message || 'Please try again.'}</Text>
      {onRetry && <Button title="Try again" onPress={onRetry} style={styles.btn} testID="retry-button" />}
    </View>
  );
}

export function EmptyView({ icon = 'search-outline', title, text, actionLabel, onAction }) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={54} color={colors.mute} />
      <Text style={styles.title}>{title}</Text>
      {!!text && <Text style={styles.text}>{text}</Text>}
      {actionLabel && <Button title={actionLabel} onPress={onAction} style={styles.btn} />}
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.skel}>
      <View style={[styles.skelBlock, { height: 170 }]} />
      <View style={[styles.skelBlock, { height: 16, width: '60%', marginTop: 14 }]} />
      <View style={[styles.skelBlock, { height: 22, width: '35%', marginTop: 10 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  title: { color: colors.white, fontFamily: fonts.head, fontSize: 26, textAlign: 'center' },
  text: { color: colors.mute, fontFamily: fonts.body, fontSize: 15, textAlign: 'center', lineHeight: 21 },
  btn: { marginTop: 10, alignSelf: 'stretch' },
  skel: { backgroundColor: colors.char, borderRadius: 6, borderWidth: 1, borderColor: colors.line, padding: 12, marginBottom: 14 },
  skelBlock: { backgroundColor: colors.char2, borderRadius: 4 },
});
