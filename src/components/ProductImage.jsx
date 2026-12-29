import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

// Shows the bike photo; if there is none (or it fails to load) a neutral placeholder keeps the layout.

export default function ProductImage({ source, style, label, resizeMode = 'cover' }) {
  const [failed, setFailed] = useState(false);
  if (!source || failed) {
    return (
      <View style={[styles.placeholder, style]} accessibilityLabel={label}>
        <Ionicons name="bicycle" size={44} color={colors.line} />
      </View>
    );
  }
  return <Image source={source} style={[styles.image, style]} resizeMode={resizeMode} accessibilityLabel={label} onError={() => setFailed(true)} />;
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 5 / 3, backgroundColor: colors.char2 },
  placeholder: { width: '100%', aspectRatio: 5 / 3, backgroundColor: colors.char2, alignItems: 'center', justifyContent: 'center' },
});
