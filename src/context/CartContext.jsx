import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { cartReducer, computeTotals, deriveItems, emptyCart, parseCode } from '../utils/cartLogic';
import { readJson, writeJson } from '../utils/storage';
import { useAuth } from './AuthContext';
import { useProducts } from './ProductsContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// Like the website, the cart lives on the device (the backend has no cart endpoints). It is saved
// in AsyncStorage, one cart per signed-in user, so it survives closing the app.
export function CartProvider({ children }) {
  const { user } = useAuth();
  const { products, status } = useProducts();
  const storageKey = `moto_cart:${user?.email || 'guest'}`;
  const [state, dispatch] = useReducer(cartReducer, emptyCart);
  const [hydrated, setHydrated] = useState(false);
  const loadedKey = useRef(null);

  // Load the saved cart for this user
  useEffect(() => {
    let alive = true;
    setHydrated(false);
    readJson(storageKey, emptyCart).then((saved) => {
      if (!alive) return;
      dispatch({ type: 'hydrate', cart: saved.cart, code: saved.code });
      loadedKey.current = storageKey;
      setHydrated(true);
    });
    return () => { alive = false; };
  }, [storageKey]);

  // Save on every change (but never before the saved cart has been loaded)
  useEffect(() => {
    if (hydrated && loadedKey.current === storageKey) writeJson(storageKey, state);
  }, [state, hydrated, storageKey]);

  // Once the catalogue is loaded from the API, forget cart lines for motorcycles that no longer exist.
  useEffect(() => {
    if (status === 'ready' && hydrated && state.cart.length) {
      const validIds = products.map((p) => p.id);
      if (state.cart.some((i) => !validIds.includes(i.id))) dispatch({ type: 'prune', validIds });
    }
  }, [status, products, hydrated, state.cart]);

  const items = useMemo(() => deriveItems(state.cart, products), [state.cart, products]);
  const totals = useMemo(() => computeTotals(items, state.code), [items, state.code]);

  const addToCart = useCallback((bike, color, qty = 1) => {
    if (bike.stock < 1) return { ok: false, message: 'This motorcycle is out of stock.' };
    dispatch({ type: 'add', id: bike.id, color: color || bike.colors[0], qty, max: bike.stock });
    return { ok: true, message: `${bike.brand} ${bike.name} added to cart` };
  }, []);
  const setQty = useCallback((item, qty) => dispatch({ type: 'qty', key: item.key, qty, max: item.bike.stock }), []);
  const removeItem = useCallback((key) => dispatch({ type: 'remove', key }), []);
  const clearCart = useCallback(() => dispatch({ type: 'clear' }), []);
  const applyCode = useCallback((raw) => {
    const code = parseCode(raw);
    if (!code) return 'That discount code is not valid.';
    dispatch({ type: 'code', code });
    return null;
  }, []);
  const removeCode = useCallback(() => dispatch({ type: 'code', code: null }), []);

  const value = useMemo(
    () => ({ items, ...totals, code: state.code, hydrated, addToCart, setQty, removeItem, clearCart, applyCode, removeCode }),
    [items, totals, state.code, hydrated, addToCart, setQty, removeItem, clearCart, applyCode, removeCode]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
