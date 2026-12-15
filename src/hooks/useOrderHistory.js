import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchOrderHistory } from '../services/orders/orderService';
import { getFriendlyError } from '../utils/errors';

const INITIAL_STATE = {
  orders: [],
  loading: true,
  loadingMore: false,
  error: null,
  hasMore: false,
};

export function useOrderHistory({ date, tableNumber }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [reloadToken, setReloadToken] = useState(0);
  const cursorRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    cursorRef.current = null;

    setState({ ...INITIAL_STATE, loading: true });

    fetchOrderHistory({ date, tableNumber })
      .then((result) => {
        if (requestIdRef.current !== requestId) return;

        cursorRef.current = result.lastDoc;
        setState({
          orders: result.orders,
          loading: false,
          loadingMore: false,
          error: null,
          hasMore: result.hasMore,
        });
      })
      .catch((error) => {
        if (requestIdRef.current !== requestId) return;

        setState({
          orders: [],
          loading: false,
          loadingMore: false,
          error: getFriendlyError(error),
          hasMore: false,
        });
      });
  }, [date, tableNumber, reloadToken]);

  const loadMore = useCallback(async () => {
    if (state.loading || state.loadingMore || !state.hasMore) return;

    const requestId = requestIdRef.current;
    setState((current) => ({ ...current, loadingMore: true, error: null }));

    try {
      const result = await fetchOrderHistory({
        date,
        tableNumber,
        cursor: cursorRef.current,
      });

      if (requestIdRef.current !== requestId) return;

      cursorRef.current = result.lastDoc;
      setState((current) => ({
        ...current,
        orders: [...current.orders, ...result.orders],
        loadingMore: false,
        hasMore: result.hasMore,
      }));
    } catch (error) {
      if (requestIdRef.current !== requestId) return;

      setState((current) => ({
        ...current,
        loadingMore: false,
        error: getFriendlyError(error),
      }));
    }
  }, [date, tableNumber, state.loading, state.loadingMore, state.hasMore]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return { ...state, loadMore, reload };
}
