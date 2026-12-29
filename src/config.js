import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 3000; // the Express backend (ecommerce-backend) listens on 3000

// Where is the Express API?
// 1. EXPO_PUBLIC_API_URL (set in .env) always wins. Use it for a deployed API or a custom address.
// 2. Expo Go on a phone: the dev server runs on your computer, and so does the backend. The
//    computer's LAN address is already known to Expo (hostUri), so we reuse it automatically.
// 3. Android emulator: 10.0.2.2 is the emulator's alias for the computer's localhost.
// 4. Web / fallback: localhost.
function resolveApiUrl() {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit && explicit.trim()) return explicit.trim().replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri ? hostUri.split(':')[0] : null;
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:${API_PORT}/api`;
  if (Platform.OS === 'android' && !host) return `http://10.0.2.2:${API_PORT}/api`;
  return `http://localhost:${API_PORT}/api`;
}

export const API_URL = resolveApiUrl();
export const REQUEST_TIMEOUT_MS = 12000;

// Same shop rules as the website (moto-shop/src/context/Store.jsx)
export const CODES = {
  RIDE10: { type: 'pct', value: 10, label: '10% off' },
  WELCOME250: { type: 'flat', value: 250, label: '$250 off' },
};
export const DELIVERY_FEE = 150;
