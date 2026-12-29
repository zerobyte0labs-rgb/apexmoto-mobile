import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchProducts } from '../api/products';

const ProductsContext = createContext(null);
export const useProducts = () => useContext(ProductsContext);

// Loads the catalogue from GET /api/products once and shares it with every screen.
// `reload()` re-fetches (pull to refresh, "Try again", cart refresh).
export function ProductsProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', products: [], error: null });
  const requestId = useRef(0);

  const reload = useCallback(async ({ silent = false } = {}) => {
    const id = ++requestId.current;
    // `silent` keeps the current list on screen while refreshing in the background.
    if (!silent) setState((s) => ({ ...s, status: s.products.length ? 'refreshing' : 'loading', error: null }));
    try {
      const products = await fetchProducts();
      if (id === requestId.current) setState({ status: 'ready', products, error: null });
      return products;
    } catch (error) {
      if (id === requestId.current) {
        // Keep showing the last good list if we have one; the screen decides how to show the error.
        setState((s) => ({ status: 'error', products: s.products, error }));
      }
      return null;
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const value = useMemo(() => ({ ...state, reload }), [state, reload]);
  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}
