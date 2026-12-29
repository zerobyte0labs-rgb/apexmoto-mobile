import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius } from '../theme';

export default function Button({ title, onPress, variant = 'primary', size = 'md', disabled, loading, style, testID, icon }) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      accessibilityLabel={title}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' && styles.lg,
        size === 'sm' && styles.sm,
        variant === 'primary' ? styles.primary : styles.ghost,
        pressed && !isDisabled && (variant === 'primary' ? styles.primaryPressed : styles.ghostPressed),
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : (
        <>
          {icon}
          <Text style={[styles.label, size === 'sm' && styles.labelSm]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 16, borderRadius: radius, borderWidth: 2, minHeight: 44 },
  lg: { paddingVertical: 14, minHeight: 52 },
  sm: { paddingVertical: 8, paddingHorizontal: 10, minHeight: 38 },
  primary: { backgroundColor: colors.red, borderColor: colors.red },
  primaryPressed: { backgroundColor: colors.red2, borderColor: colors.red2 },
  ghost: { backgroundColor: 'transparent', borderColor: colors.line },
  ghostPressed: { borderColor: colors.white },
  disabled: { opacity: 0.45 },
  label: { color: colors.white, fontFamily: fonts.semi, fontSize: 16 },
  labelSm: { fontSize: 14 },
});
