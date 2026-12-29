import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Chip from '../components/Chip';
import ProductCard from '../components/ProductCard';
import { EmptyView, ErrorView, SkeletonCard } from '../components/StateViews';
import { useToast } from '../components/Toast';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { CATEGORIES } from '../data/categories';
import { colors, fonts, radius } from '../theme';
import { SORTS, filterProducts, sortProducts } from '../utils/catalog';

export default function ProductsScreen({ navigation }) {
  const { products, status, error, reload } = useProducts();
  const { addToCart } = useCart();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [sort, setSort] = useState('popular');
  const [inStockOnly, setInStockOnly] = useState(false);

  const list = useMemo(
    () => sortProducts(filterProducts(products, { query, category, inStockOnly }), sort),
    [products, query, category, sort, inStockOnly]
  );
  const filtersActive = !!query || !!category || inStockOnly;
  const resetFilters = () => { setQuery(''); setCategory(null); setInStockOnly(false); };

  const open = useCallback((bike) => navigation.navigate('ProductDetails', { id: bike.id, title: `${bike.brand} ${bike.name}` }), [navigation]);
  const add = useCallback((bike) => {
    const r = addToCart(bike);
    toast(r.message);
  }, [addToCart, toast]);

  const renderItem = useCallback(({ item }) => <ProductCard bike={item} onOpen={open} onAdd={add} />, [open, add]);

  // First load: skeletons. Failed first load: error with retry.
  if (status === 'loading' && !products.length) {
    return <View style={styles.screen}><View style={styles.pad}>{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}</View></View>;
  }
  if (status === 'error' && !products.length) {
    return <View style={styles.screen}><ErrorView error={error} title="Could not load motorcycles" onRetry={() => reload()} /></View>;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.mute} />
        <TextInput
          testID="search-input"
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, brand, model or category"
          placeholderTextColor={colors.mute}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search motorcycles"
        />
        {!!query && <Ionicons name="close-circle" size={20} color={colors.mute} onPress={() => setQuery('')} accessibilityLabel="Clear search" />}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.chips}>
        <Chip label="All" selected={!category} onPress={() => setCategory(null)} testID="cat-all" />
        {CATEGORIES.map((c) => <Chip key={c.slug} label={c.name} selected={category === c.slug} onPress={() => setCategory(category === c.slug ? null : c.slug)} testID={`cat-${c.slug}`} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.chips}>
        {SORTS.map((s) => <Chip key={s.value} label={s.label} selected={sort === s.value} onPress={() => setSort(s.value)} testID={`sort-${s.value}`} />)}
        <Chip label="In stock only" selected={inStockOnly} onPress={() => setInStockOnly((v) => !v)} testID="in-stock-only" />
      </ScrollView>

      {status === 'error' && (
        <Text style={styles.banner} accessibilityRole="alert" testID="refresh-error">Could not refresh: {error?.message} Showing the last loaded list.</Text>
      )}
      <Text style={styles.count} testID="result-count">{list.length} {list.length === 1 ? 'motorcycle' : 'motorcycles'}</Text>

      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listPad}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={status === 'refreshing'} onRefresh={() => reload()} tintColor={colors.red} colors={[colors.red]} progressBackgroundColor={colors.char} />}
        ListEmptyComponent={
          <EmptyView
            title="No motorcycles found"
            text={filtersActive ? 'Try a different search or clear the filters.' : 'The shop has no motorcycles yet.'}
            actionLabel={filtersActive ? 'Clear filters' : undefined}
            onAction={resetFilters}
          />
        }
        initialNumToRender={4}
        windowSize={7}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.black },
  pad: { padding: 16 },
  listPad: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 12, backgroundColor: colors.char, borderWidth: 1, borderColor: colors.line, borderRadius: radius },
  searchInput: { flex: 1, color: colors.white, fontFamily: fonts.body, fontSize: 16, paddingVertical: 11 },
  rowScroll: { flexGrow: 0, flexShrink: 0, marginTop: 10 },
  chips: { paddingHorizontal: 16, gap: 8 },
  count: { color: colors.mute, fontFamily: fonts.medium, fontSize: 14, marginHorizontal: 16, marginVertical: 10 },
  banner: { color: colors.warn, fontFamily: fonts.medium, fontSize: 13, marginHorizontal: 16, marginTop: 10 },
});
