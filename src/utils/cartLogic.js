import { CODES } from '../config';
import { finalPrice } from './format';

// Cart rules ported 1:1 from the website (moto-shop/src/context/Store.jsx), as pure functions
// so they can be unit-tested without React.

export const lineKey = (id, color) => `${id}|${color}`;

export const emptyCart = { cart: [], code: null };

export function cartReducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return { cart: Array.isArray(action.cart) ? action.cart : [], code: CODES[action.code] ? action.code : null };
    case 'add': {
      const key = lineKey(action.id, action.color);
      const found = state.cart.find((i) => i.key === key);
      const cart = found
        ? state.cart.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + action.qty, action.max) } : i))
        : [...state.cart, { key, id: action.id, color: action.color, qty: Math.min(action.qty, action.max) }];
      return { ...state, cart };
    }
    case 'qty':
      return {
        ...state,
        cart: state.cart.map((i) => (i.key === action.key ? { ...i, qty: Math.max(1, Math.min(action.qty, action.max)) } : i)),
      };
    case 'remove':
      return { ...state, cart: state.cart.filter((i) => i.key !== action.key) };
    case 'prune': // drop lines whose product no longer exists on the server
      return { ...state, cart: state.cart.filter((i) => action.validIds.includes(i.id)) };
    case 'clear':
      return emptyCart;
    case 'code':
      return { ...state, code: action.code };
    default:
      return state;
  }
}

// Joins cart lines with the live product data from the API (current price, stock, photos...).
// Quantities are clamped to the stock the server reports right now.
export function deriveItems(cart, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  return cart
    .map((c) => {
      const bike = byId.get(c.id);
      if (!bike) return null;
      return { ...c, bike, qty: Math.max(1, Math.min(c.qty, Math.max(bike.stock, 1))) };
    })
    .filter(Boolean);
}

export function computeTotals(items, code) {
  const subtotal = items.reduce((t, i) => t + finalPrice(i.bike) * i.qty, 0);
  const promo = code ? CODES[code] || null : null;
  const discount = promo ? Math.min(subtotal, promo.type === 'pct' ? Math.round((subtotal * promo.value) / 100) : promo.value) : 0;
  const count = items.reduce((t, i) => t + i.qty, 0);
  return { subtotal, discount, total: subtotal - discount, promo, count };
}

// Returns the normalised code, or null when it is not a valid discount code.
export function parseCode(raw) {
  const code = String(raw || '').trim().toUpperCase();
  return CODES[code] ? code : null;
}
