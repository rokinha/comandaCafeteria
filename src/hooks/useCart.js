import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import {
  cartReducer,
  createCartLine,
  getCartTotals,
  initialCartState,
  parseStoredCart,
  serializeCart,
} from '../utils/cart';
import { readStorage, removeStorage, writeStorage } from '../utils/storage';

export function useCart() {
  const [state, dispatch] = useReducer(cartReducer, undefined, () => ({
    ...initialCartState(),
    items: parseStoredCart(readStorage(APP_CONFIG.storage.cartKey)),
  }));

  useEffect(() => {
    if (state.items.length === 0) {
      removeStorage(APP_CONFIG.storage.cartKey);
      return;
    }

    writeStorage(APP_CONFIG.storage.cartKey, serializeCart(state.items));
  }, [state.items]);

  const addProduct = useCallback((product, { quantity = 1, temperature = null, notes = '' } = {}) => {
    const line = createCartLine({ product, quantity, temperature, notes });
    dispatch({ type: 'ADD_ITEM', line });
    return line;
  }, []);

  const setQuantity = useCallback((lineId, quantity) => {
    dispatch({ type: 'SET_QUANTITY', lineId, quantity });
  }, []);

  const setNotes = useCallback((lineId, notes) => {
    dispatch({ type: 'SET_NOTES', lineId, notes });
  }, []);

  const removeItem = useCallback((lineId) => {
    dispatch({ type: 'REMOVE_ITEM', lineId });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const totals = useMemo(() => getCartTotals(state.items), [state.items]);

  return {
    items: state.items,
    totals,
    addProduct,
    setQuantity,
    setNotes,
    removeItem,
    clear,
  };
}
