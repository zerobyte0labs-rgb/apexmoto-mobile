import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

// Small confirmation message at the bottom of the screen (like the website's toast).
export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  const show = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), 2200);
  }, []);
  const value = useMemo(() => show, [show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      {!!message && (
        <View style={styles.wrap} pointerEvents="none">
          <View style={styles.toast} accessibilityLiveRegion="polite">
            <Text style={styles.text} testID="toast-text">{message}</Text>
          </View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, bottom: 92, alignItems: 'center' },
  toast: { backgroundColor: colors.white, borderRadius: radius, paddingVertical: 10, paddingHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
  text: { color: colors.black, fontFamily: fonts.semi, fontSize: 14 },
});
