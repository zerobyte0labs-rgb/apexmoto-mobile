import { StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';

export default function Rating({ value, reviews }) {
  const full = Math.round(value);
  return (
    <Text style={styles.row} accessibilityLabel={`Rated ${value.toFixed(1)} out of 5${reviews ? ` from ${reviews} reviews` : ''}`}>
      <Text style={styles.stars}>{'★'.repeat(full)}{'☆'.repeat(5 - full)}</Text>
      <Text style={styles.value}>  {value.toFixed(1)}</Text>
      {reviews !== undefined && <Text style={styles.count}> ({reviews})</Text>}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { fontSize: 14 },
  stars: { color: colors.warn },
  value: { color: colors.white, fontFamily: fonts.semi },
  count: { color: colors.mute, fontFamily: fonts.body },
});
