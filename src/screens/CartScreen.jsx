import { useCallback, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Button from '../components/Button';
import ProductImage from '../components/ProductImage';
import QuantityStepper from '../components/QuantityStepper';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import TextField from '../components/TextField';
import { useToast } from '../components/Toast';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { DELIVERY_FEE } from '../config';
import { colors, fonts, radius } from '../theme';
import { finalPrice, money } from '../utils/format';

export default function CartScreen({ navigation }) {
  const { items, subtotal, discount, total, promo, code, count, hydrated, setQty, removeItem, clearCart, applyCode, removeCode } = useCart();
  const { status, error, reload, products } = useProducts();
  const toast = useToast();
  const [input, setInput] = useState('');
  const [codeError, setCodeError] = useState('');

  // Prices and stock can change on the server, so refresh them whenever the cart is opened.
  useFocusEffect(useCallback(() => { reload({ silent: true }); }, [reload]));

  const apply = () => {
    const err = applyCode(input);
    setCodeError(err || '');
    if (!err) { setInput(''); toast('Discount code applied'); }
  };

  const confirmClear = () => {
    const run = () => { clearCart(); toast('Cart cleared'); };
    if (Platform.OS === 'web') { run(); return; }
    Alert.alert('Clear cart', 'Remove all motorcycles from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: run },
    ]);
  };

  if (!hydrated || (status === 'loading' && !products.length)) {
    return <View style={styles.screen}><LoadingView label="Loading your cart…" /></View>;
  }
  if (status === 'error' && !products.length) {
    return <View style={styles.screen}><ErrorView error={error} title="Could not load your cart" onRetry={() => reload()} /></View>;
  }
  if (!items.length) {
    return (
      <View style={styles.screen}>
        <EmptyView icon="cart-outline" title="Your cart is empty" text="Add a motorcycle to start your order." actionLabel="Browse motorcycles" onAction={() => navigation.navigate('Shop')} />
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const { bike } = item;
    return (
      <View style={styles.line} testID={`cart-line-${bike.id}`}>
        <Pressable onPress={() => navigation.navigate('ProductDetails', { id: bike.id, title: `${bike.brand} ${bike.name}` })} accessibilityRole="button" accessibilityLabel={`Open ${bike.brand} ${bike.name}`} style={styles.thumbWrap}>
          <ProductImage source={bike.images[0]} style={styles.thumb} label={`${bike.brand} ${bike.name}`} />
        </Pressable>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{bike.brand} {bike.name}</Text>
          <Text style={styles.meta}>Color: {item.color} · {money(finalPrice(bike))} each</Text>
          {item.qty >= bike.stock && <Text style={styles.low}>Maximum available quantity</Text>}
          <View style={styles.qtyRow}>
            <QuantityStepper value={item.qty} min={1} max={Math.max(bike.stock, 1)} onChange={(q) => setQty(item, q)} label={`Quantity of ${bike.name}`} testID={`qty-${bike.id}`} />
            <Text style={styles.lineTotal} testID={`line-total-${bike.id}`}>{money(finalPrice(bike) * item.qty)}</Text>
          </View>
          <Pressable onPress={() => { removeItem(item.key); toast('Removed from cart'); }} accessibilityRole="button" accessibilityLabel={`Remove ${bike.name} from cart`} testID={`remove-${bike.id}`} hitSlop={8}>
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const footer = (
    <View style={styles.summary}>
      <Text style={styles.summaryTitle}>Order summary</Text>
      {promo ? (
        <View style={styles.codeApplied}>
          <Text style={styles.codeText} testID="code-applied">Code {code} applied ({promo.label})</Text>
          <Pressable onPress={removeCode} accessibilityRole="button" accessibilityLabel="Remove discount code" testID="remove-code" hitSlop={8}><Text style={styles.remove}>Remove</Text></Pressable>
        </View>
      ) : (
        <View style={styles.codeRow}>
          <TextField label="Discount code" testID="code-input" value={input} onChangeText={(t) => { setInput(t); setCodeError(''); }} error={codeError} autoCapitalize="characters" placeholder="e.g. RIDE10" style={styles.codeField} onSubmitEditing={apply} />
          <Button title="Apply" variant="ghost" onPress={apply} disabled={!input.trim()} style={styles.applyBtn} testID="code-apply" />
        </View>
      )}
      <Text style={styles.hint}>Try RIDE10 or WELCOME250</Text>
      <View style={styles.sumRow}><Text style={styles.sumLabel}>Motorcycles ({count})</Text><Text style={styles.sumValue} testID="subtotal">{money(subtotal)}</Text></View>
      {discount > 0 && <View style={styles.sumRow}><Text style={styles.sumLabel}>Discount</Text><Text style={[styles.sumValue, { color: colors.ok }]} testID="discount">-{money(discount)}</Text></View>}
      <View style={[styles.sumRow, styles.totalRow]}><Text style={styles.totalLabel}>Total (before delivery)</Text><Text style={styles.totalValue} testID="total">{money(total)}</Text></View>
      <Text style={styles.hint}>Delivery is optional ({money(DELIVERY_FEE)} for home delivery, free store pickup) and is never included in the motorcycle price.</Text>
      {status === 'error' && <Text style={styles.warn} testID="cart-refresh-error">Could not refresh prices: {error?.message}</Text>}
      <Button title="Clear cart" variant="ghost" onPress={confirmClear} style={{ marginTop: 14 }} testID="clear-cart" />
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={items}
      keyExtractor={(i) => i.key}
      renderItem={renderItem}
      ListFooterComponent={footer}
      contentContainerStyle={styles.pad}
      keyboardShouldPersistTaps="handled"
      testID="cart-list"
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  pad: { padding: 16, paddingBottom: 40 },
  line: { flexDirection: 'row', gap: 12, backgroundColor: colors.char, borderWidth: 1, borderColor: colors.line, borderRadius: radius, padding: 10, marginBottom: 12 },
  thumbWrap: { width: 104 },
  thumb: { width: 104, height: 78, aspectRatio: undefined, borderRadius: 4 },
  info: { flex: 1, gap: 3 },
  name: { color: colors.white, fontFamily: fonts.head, fontSize: 22, lineHeight: 24 },
  meta: { color: colors.mute, fontFamily: fonts.body, fontSize: 13 },
  low: { color: colors.warn, fontFamily: fonts.medium, fontSize: 13 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, gap: 8 },
  lineTotal: { color: colors.white, fontFamily: fonts.head, fontSize: 24 },
  remove: { color: colors.white, fontFamily: fonts.medium, fontSize: 14, textDecorationLine: 'underline', marginTop: 4 },
  summary: { backgroundColor: colors.char, borderWidth: 1, borderColor: colors.line, borderRadius: radius, padding: 16, marginTop: 4 },
  summaryTitle: { color: colors.white, fontFamily: fonts.head, fontSize: 26, marginBottom: 10 },
  codeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  codeField: { flex: 1, marginBottom: 6 },
  applyBtn: { marginTop: 27 },
  codeApplied: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(62,207,122,0.12)', borderWidth: 1, borderColor: colors.ok, borderRadius: radius, padding: 10, marginBottom: 6 },
  codeText: { color: colors.ok, fontFamily: fonts.semi, fontSize: 14, flex: 1 },
  hint: { color: colors.mute, fontFamily: fonts.body, fontSize: 13, marginVertical: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  sumLabel: { color: colors.white, fontFamily: fonts.body, fontSize: 16 },
  sumValue: { color: colors.white, fontFamily: fonts.semi, fontSize: 16 },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 10, marginTop: 10 },
  totalLabel: { color: colors.white, fontFamily: fonts.semi, fontSize: 17 },
  totalValue: { color: colors.white, fontFamily: fonts.headXL, fontSize: 30 },
  warn: { color: colors.warn, fontFamily: fonts.medium, fontSize: 13, marginTop: 8 },
});
