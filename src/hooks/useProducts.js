import { useEffect, useState } from 'react';
import { subscribeProducts } from '../services/products/productService';
import { getFriendlyError } from '../utils/errors';

export function useProducts({ includeInactive = false } = {}) {
  const [state, setState] = useState({ products: [], loading: true, error: null });

  useEffect(() => {
    setState((current) => ({ ...current, loading: true, error: null }));

    const unsubscribe = subscribeProducts(
      { includeInactive },
      (products) => setState({ products, loading: false, error: null }),
      (error) =>
        setState({ products: [], loading: false, error: getFriendlyError(error) }),
    );

    return unsubscribe;
  }, [includeInactive]);

  return state;
}
