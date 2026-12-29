import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '../theme';

export default function TextField({ label, error, secureTextEntry, testID, style, ...props }) {
  const [hidden, setHidden] = useState(!!secureTextEntry);
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, !!error && styles.boxError]}>
        <TextInput
          testID={testID}
          accessibilityLabel={label}
          placeholderTextColor={colors.mute}
          style={styles.input}
          secureTextEntry={hidden}
          autoCapitalize="none"
          autoCorrect={false}
          {...props}
        />
        {secureTextEntry && (
          <Pressable onPress={() => setHidden((h) => !h)} accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.mute} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { color: colors.white, fontFamily: fonts.medium, fontSize: 14, marginBottom: 6 },
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.char, borderWidth: 1, borderColor: colors.line, borderRadius: radius, paddingHorizontal: 12 },
  boxError: { borderColor: colors.red2 },
  input: { flex: 1, color: colors.white, fontFamily: fonts.body, fontSize: 16, paddingVertical: 12 },
  error: { color: colors.error, fontFamily: fonts.body, fontSize: 13, marginTop: 4 },
});
