import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { LoadingView } from '../components/StateViews';
import { ToastProvider } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { CartProvider, useCart } from '../context/CartContext';
import { ProductsProvider } from '../context/ProductsContext';
import AccountScreen from '../screens/AccountScreen';
import CartScreen from '../screens/CartScreen';
import LoginScreen from '../screens/LoginScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import ProductsScreen from '../screens/ProductsScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { colors, fonts } from '../theme';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.black, card: colors.black, border: colors.line, primary: colors.red, text: colors.white },
};

const headerOptions = {
  headerStyle: { backgroundColor: colors.black },
  headerTintColor: colors.white,
  headerTitleStyle: { fontFamily: fonts.head, fontSize: 24 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.black },
};

const Logo = () => <Text style={styles.logo}>APEX<Text style={{ color: colors.red }}>MOTO</Text></Text>;

const AuthStack = createNativeStackNavigator();
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.black } }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();
const ICONS = { Shop: ['bag', 'bag-outline'], Cart: ['cart', 'cart-outline'], Account: ['person', 'person-outline'] };

function Tabs() {
  const { count } = useCart();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: colors.red2,
        tabBarInactiveTintColor: colors.mute,
        tabBarStyle: { backgroundColor: colors.char, borderTopColor: colors.line },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: colors.red, color: '#fff', fontFamily: fonts.semi },
        tabBarIcon: ({ focused, color, size }) => <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Shop" component={ProductsScreen} options={{ headerTitle: () => <Logo />, tabBarLabel: 'Shop', tabBarButtonTestID: 'tab-shop' }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Shopping cart', tabBarBadge: count > 0 ? count : undefined, tabBarButtonTestID: 'tab-cart' }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ title: 'My account', tabBarButtonTestID: 'tab-account' }} />
    </Tab.Navigator>
  );
}

const MainStack = createNativeStackNavigator();
function MainNavigator() {
  return (
    <MainStack.Navigator screenOptions={headerOptions}>
      <MainStack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <MainStack.Screen name="ProductDetails" component={ProductDetailsScreen} options={({ route }) => ({ title: route.params?.title || 'Motorcycle', headerBackTitle: 'Back' })} />
    </MainStack.Navigator>
  );
}

// The JWT decides which half of the app is shown: no token -> Login/Register, token -> the shop.
// The products and the cart are only loaded after a successful login.
export default function AppNavigator() {
  const { status } = useAuth();
  return (
    <NavigationContainer theme={theme}>
      {status === 'restoring' && <View style={styles.boot}><LoadingView label="Starting…" /></View>}
      {status === 'signedOut' && <AuthNavigator />}
      {status === 'signedIn' && (
        <ProductsProvider>
          <CartProvider>
            <ToastProvider>
              <MainNavigator />
            </ToastProvider>
          </CartProvider>
        </ProductsProvider>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  logo: { color: colors.white, fontFamily: fonts.headXL, fontSize: 26, letterSpacing: 1 },
  boot: { flex: 1, backgroundColor: colors.black },
});
