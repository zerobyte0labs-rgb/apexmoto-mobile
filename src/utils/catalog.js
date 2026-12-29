import { finalPrice } from './format';

// Search / filter / sort for the product list. Runs on the device on the list loaded from the API,
// exactly like the website's Shop page.
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '');

export const SORTS = [
  { value: 'popular', label: 'Popular' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
  { value: 'rating', label: 'Top rated' },
];

// Every word typed must match the name, brand, model or category (in any order).
export function matchesQuery(bike, query) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = norm(`${bike.brand} ${bike.name} ${bike.categoryName} ${bike.category}`);
  const compact = hay.replace(/ /g, '');
  return words.every((w) => hay.includes(w) || compact.includes(w));
}

export function filterProducts(products, { query = '', category = null, inStockOnly = false } = {}) {
  return products.filter((b) => (
    matchesQuery(b, query) &&
    (!category || b.category === category) &&
    (!inStockOnly || b.stock > 0)
  ));
}

export function sortProducts(products, sort = 'popular') {
  const list = [...products];
  const by = {
    popular: (a, b) => b.popularity - a.popularity,
    'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
    'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  };
  return list.sort(by[sort] || by.popular);
}
