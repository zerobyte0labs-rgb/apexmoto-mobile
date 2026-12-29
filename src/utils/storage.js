import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// The JWT is a credential, so on Android/iOS it goes into the encrypted keystore (SecureStore).
// SecureStore does not exist on web, where we fall back to AsyncStorage (localStorage).
// That fallback only exists so the app can also be previewed in a browser during development.
const secure = Platform.OS !== 'web';

export const secureStorage = {
  get: (key) => (secure ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key)),
  set: (key, value) => (secure ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value)),
  remove: (key) => (secure ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key)),
};

// Non-sensitive data (the cart) uses plain AsyncStorage, like localStorage on the website.
export async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
export async function writeJson(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: the cart still works in memory */
  }
}
