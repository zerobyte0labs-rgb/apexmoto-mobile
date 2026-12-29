import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

// Shared frame for the Login and Register screens.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ImageBackground source={require('../../assets/brand/hero.jpg')} style={styles.hero} imageStyle={styles.heroImage}>
          <View style={styles.heroShade}>
            <Text style={styles.logo}>APEX<Text style={styles.logoRed}>MOTO</Text></Text>
            <Text style={styles.tagline}>Ride something extraordinary.</Text>
          </View>
        </ImageBackground>
        <View style={styles.form}>
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.black },
  scroll: { flexGrow: 1, paddingBottom: 32 },
  hero: { height: 210, marginBottom: 22 },
  heroImage: { resizeMode: 'cover' },
  heroShade: { flex: 1, backgroundColor: 'rgba(14,15,16,0.68)', alignItems: 'center', justifyContent: 'center', paddingTop: 24 },
  logo: { color: colors.white, fontFamily: fonts.headXL, fontSize: 46, letterSpacing: 1 },
  logoRed: { color: colors.red },
  tagline: { color: colors.mute, fontFamily: fonts.body, fontSize: 15 },
  form: { paddingHorizontal: 24 },
  title: { color: colors.white, fontFamily: fonts.head, fontSize: 32, marginBottom: 4 },
  subtitle: { color: colors.mute, fontFamily: fonts.body, fontSize: 15, marginBottom: 18 },
});
