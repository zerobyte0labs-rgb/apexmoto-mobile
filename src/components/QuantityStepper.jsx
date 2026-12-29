import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';

export default function QuantityStepper({ value, min = 1, max, onChange, label = 'Quantity', testID }) {
  return (
    <View style={styles.row} accessibilityRole="adjustable" accessibilityLabel={`${label}: ${value}`}>
      <Pressable testID={testID && `${testID}-dec`} style={[styles.btn, value <= min && styles.off]} disabled={value <= min} onPress={() => onChange(value - 1)} accessibilityRole="button" accessibilityLabel="Decrease quantity">
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.value} testID={testID && `${testID}-value`}>{value}</Text>
      <Pressable testID={testID && `${testID}-inc`} style={[styles.btn, value >= max && styles.off]} disabled={value >= max} onPress={() => onChange(value + 1)} accessibilityRole="button" accessibilityLabel="Increase quantity">
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: radius, backgroundColor: colors.char },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  sign: { color: colors.white, fontSize: 22, fontFamily: fonts.semi },
  value: { minWidth: 36, textAlign: 'center', color: colors.white, fontFamily: fonts.semi, fontSize: 17 },
});
