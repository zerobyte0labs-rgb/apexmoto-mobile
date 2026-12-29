import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { fetchProduct } from '../api/products';
import Button from '../components/Button';
import ProductImage from '../components/ProductImage';
import QuantityStepper from '../components/QuantityStepper';
import Rating from '../components/Rating';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { SWATCH, colors, fonts, radius } from '../theme';
import { finalPrice, money, stockLabel } from '../utils/format';

const TONE = { in: colors.ok, low: colors.warn, out: colors.error };

export function specRows(bike) {
  const unit = bike.engine === 'Electric' ? 'kWh/100km' : 'L/100km';
  return [
    ['Category', bike.categoryName],
    ['Brand', bike.brand],
    ['Condition', `${bike.condition} (${bike.year})`],
    ['Engine', bike.engine],
    ['Engine capacity', bike.engine === 'Electric' ? 'N/A (electric motor)' : `${bike.cc} cc`],
    ['Top speed', `${bike.topSpeed} km/h`],
    ['Transmission', bike.transmission],
    ['Intended use', bike.use],
    ['Consumption', `${bike.consumption} ${unit}`],
    ['Available colors', bike.colors.join(', ')],
  ];
}

export default function ProductDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { products } = useProducts();
  const { addToCart } = useCart();
  const toast = useToast();
  const { width } = useWindowDimensions();

  // Show the list's copy immediately, then ask the API for the latest version of this motorcycle.
  const cached = products.find((p) => p.id === id) || null;
  const [bike, setBike] = useState(cached);
  const [status, setStatus] = useState(cached ? 'ready' : 'loading'); // loading | ready | error | notfound
  const [error, setError] = useState(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const load = useCallback(async () => {
    if (!bike) setStatus('loading');
    setRefreshFailed(false);
    try {
      const fresh = await fetchProduct(id);
      if (!alive.current) return;
      setBike(fresh);
      setStatus('ready');
    } catch (e) {
      if (!alive.current) return;
      if (e.kind === 'not_found') { setStatus('notfound'); setBike(null); return; }
      if (cached || bike) { setRefreshFailed(true); setStatus('ready'); return; }
      setError(e);
      setStatus('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (status === 'loading') return <View style={styles.screen}><LoadingView label="Loading motorcycle…" /></View>;
  if (status === 'error') return <View style={styles.screen}><ErrorView error={error} title="Could not load this motorcycle" onRetry={load} /></View>;
  if (status === 'notfound' || !bike) {
    return (
      <View style={styles.screen}>
        <EmptyView icon="help-circle-outline" title="Motorcycle not found" text="It may have been removed from the shop." actionLabel="Back to the shop" onAction={() => navigation.goBack()} />
      </View>
    );
  }

  const selected = color && bike.colors.includes(color) ? color : bike.colors[0];
  const stock = stockLabel(bike.stock);
  const out = bike.stock < 1;
  const maxQty = Math.max(1, bike.stock);
  const gallery = bike.images.length ? bike.images : [null];
  const imageHeight = Math.round((width * 3) / 5);

  const add = () => {
    const r = addToCart(bike, selected, qty);
    toast(r.ok ? `${qty} × ${bike.brand} ${bike.name} (${selected}) added to cart` : r.message);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="details-screen">
      <FlatList
        data={gallery}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => <View style={{ width }}><ProductImage source={item} style={{ height: imageHeight, aspectRatio: undefined }} label={`${bike.brand} ${bike.name}`} /></View>}
      />
      {gallery.length > 1 && (
        <View style={styles.dots} accessibilityLabel={`Photo ${photo + 1} of ${gallery.length}`}>
          {gallery.map((_, i) => <View key={i} style={[styles.dot, i === photo && styles.dotOn]} />)}
        </View>
      )}

      <View style={styles.body}>
        {refreshFailed && <Text style={styles.banner} accessibilityRole="alert" testID="details-refresh-error">Could not refresh this motorcycle. Showing saved details.</Text>}
        <Text style={styles.cat}>{bike.categoryName}</Text>
        <Text style={styles.title} testID="details-title">{bike.brand} {bike.name}</Text>
        <Rating value={bike.rating} reviews={bike.reviews} />

        <View style={styles.priceRow}>
          <Text style={styles.price} testID="details-price">{money(finalPrice(bike))}</Text>
          {bike.discount > 0 && (
            <>
              <Text style={styles.was}>{money(bike.price)}</Text>
              <Text style={styles.badge}>-{bike.discount}%</Text>
            </>
          )}
        </View>
        <Text style={[styles.stock, { color: TONE[stock.tone] }]} testID="details-stock">
          {out ? 'Out of stock' : bike.stock <= 3 ? `Only ${bike.stock} left` : `In stock (${bike.stock} available)`}
        </Text>
        {!!bike.description && <Text style={styles.desc}>{bike.description}</Text>}

        <Text style={styles.label}>Color: <Text style={styles.labelStrong}>{selected}</Text></Text>
        <View style={styles.swatches}>
          {bike.colors.map((c) => (
            <Pressable key={c} onPress={() => setColor(c)} accessibilityRole="button" accessibilityLabel={c} accessibilityState={{ selected: selected === c }} testID={`swatch-${c}`} style={[styles.swatch, { backgroundColor: SWATCH[c] || colors.mute }, selected === c && styles.swatchOn]} />
          ))}
        </View>

        <View style={styles.buyRow}>
          <QuantityStepper value={Math.min(qty, maxQty)} min={1} max={maxQty} onChange={setQty} testID="details-qty" />
          <Button title={out ? 'Out of stock' : 'Add to cart'} size="lg" disabled={out} onPress={add} style={styles.flex} testID="details-add" />
        </View>
        <Button title="View cart" variant="ghost" onPress={() => navigation.navigate('Tabs', { screen: 'Cart' })} style={styles.viewCart} testID="details-view-cart" />

        <Text style={styles.section}>Specifications</Text>
        <View style={styles.table}>
          {specRows(bike).map(([k, v], i) => (
            <View key={k} style={[styles.tr, i % 2 === 1 && styles.trAlt]}>
              <Text style={styles.th}>{k}</Text>
              <Text style={styles.td}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  content: { paddingBottom: 40 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.red },
  body: { padding: 16, gap: 6 },
  banner: { color: colors.warn, fontFamily: fonts.medium, fontSize: 13, marginBottom: 6 },
  cat: { color: colors.mute, fontFamily: fonts.body, fontSize: 14 },
  title: { color: colors.white, fontFamily: fonts.headXL, fontSize: 34, lineHeight: 36 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 8 },
  price: { color: colors.white, fontFamily: fonts.headXL, fontSize: 38 },
  was: { color: colors.mute, fontFamily: fonts.body, fontSize: 17, textDecorationLine: 'line-through' },
  badge: { backgroundColor: colors.red, color: '#fff', fontFamily: fonts.semi, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 3, overflow: 'hidden', fontSize: 15 },
  stock: { fontFamily: fonts.semi, fontSize: 15 },
  desc: { color: '#d4d7da', fontFamily: fonts.body, fontSize: 16, lineHeight: 23, marginTop: 8 },
  label: { color: colors.white, fontFamily: fonts.body, fontSize: 15, marginTop: 14 },
  labelStrong: { fontFamily: fonts.semi },
  swatches: { flexDirection: 'row', gap: 12, marginTop: 8 },
  swatch: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.line },
  swatchOn: { borderColor: colors.red2, borderWidth: 3 },
  buyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  flex: { flex: 1 },
  viewCart: { marginTop: 8 },
  section: { color: colors.white, fontFamily: fonts.head, fontSize: 26, marginTop: 24, marginBottom: 6 },
  table: { borderWidth: 1, borderColor: colors.line, borderRadius: radius, overflow: 'hidden' },
  tr: { flexDirection: 'row', paddingVertical: 11, paddingHorizontal: 12, backgroundColor: colors.char },
  trAlt: { backgroundColor: colors.char2 },
  th: { width: '42%', color: colors.mute, fontFamily: fonts.medium, fontSize: 14 },
  td: { flex: 1, color: colors.white, fontFamily: fonts.body, fontSize: 15 },
});
