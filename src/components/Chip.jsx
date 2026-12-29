import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';

export default function Chip({ label, selected, onPress, testID }) {
  return (
    <Pressable testID={testID} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!selected }} accessibilityLabel={label} style={[styles.chip, selected && styles.on]}>
      <Text style={[styles.text, selected && styles.textOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.char },
  on: { backgroundColor: colors.red, borderColor: colors.red },
  text: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  textOn: { color: '#fff', fontFamily: fonts.semi },
});
