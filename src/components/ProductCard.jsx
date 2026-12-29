import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { finalPrice, money, stockLabel } from '../utils/format';
import Button from './Button';
import ProductImage from './ProductImage';
import Rating from './Rating';

const TONE = { in: colors.ok, low: colors.warn, out: colors.error };

function ProductCard({ bike, onOpen, onAdd }) {
  const stock = stockLabel(bike.stock);
  const out = bike.stock < 1;
  return (
    <View style={styles.card} testID={`product-card-${bike.id}`}>
      <Pressable onPress={() => onOpen(bike)} accessibilityRole="button" accessibilityLabel={`${bike.brand} ${bike.name} details`}>
        <View>
          <ProductImage source={bike.images[0]} label={`${bike.brand} ${bike.name}`} />
          {bike.discount > 0 && <Text style={styles.badge}>-{bike.discount}%</Text>}
          {bike.condition === 'Used' && <Text style={[styles.badge, styles.badgeDark]}>Used</Text>}
        </View>
        <View style={styles.body}>
          <Text style={styles.cat}>{bike.categoryName}</Text>
          <Text style={styles.title} numberOfLines={2}>{bike.brand} {bike.name}</Text>
          <Rating value={bike.rating} reviews={bike.reviews} />
          <View style={styles.priceRow}>
            <Text style={styles.price}>{money(finalPrice(bike))}</Text>
            {bike.discount > 0 && <Text style={styles.was}>{money(bike.price)}</Text>}
          </View>
          <View style={styles.specs}>
            <Text style={styles.spec}>{bike.engine === 'Electric' ? 'Electric' : `${bike.cc} cc`}</Text>
            <Text style={styles.spec}>{bike.topSpeed} km/h</Text>
            <Text style={[styles.spec, { color: TONE[stock.tone] }]}>{stock.text}</Text>
          </View>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <Button title="Details" variant="ghost" size="sm" onPress={() => onOpen(bike)} style={styles.flex} />
        <Button title={out ? 'Sold out' : 'Add to cart'} size="sm" disabled={out} onPress={() => onAdd(bike)} style={styles.flex} testID={`add-${bike.id}`} />
      </View>
    </View>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  card: { backgroundColor: colors.char, borderRadius: radius, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', marginBottom: 16 },
  body: { padding: 14, gap: 4 },
  cat: { color: colors.mute, fontFamily: fonts.body, fontSize: 13 },
  title: { color: colors.white, fontFamily: fonts.head, fontSize: 24, lineHeight: 27 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 4 },
  price: { color: colors.white, fontFamily: fonts.head, fontSize: 26 },
  was: { color: colors.mute, fontFamily: fonts.body, fontSize: 15, textDecorationLine: 'line-through' },
  specs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  spec: { backgroundColor: colors.char2, color: colors.white, fontFamily: fonts.body, fontSize: 13, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 3, overflow: 'hidden' },
  badge: { position: 'absolute', top: 10, left: 10, backgroundColor: colors.red, color: '#fff', fontFamily: fonts.semi, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 3, overflow: 'hidden', fontSize: 14 },
  badgeDark: { left: undefined, right: 10, backgroundColor: '#000', borderWidth: 1, borderColor: colors.line },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  flex: { flex: 1 },
});
