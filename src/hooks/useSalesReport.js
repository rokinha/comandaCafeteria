import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDeliveredOrdersForReport } from '../services/orders/orderService';
import { getFriendlyError } from '../utils/errors';

const INITIAL_STATE = {
  orders: [],
  loading: true,
  error: null,
};

export function useSalesReport({ startDate, endDate, enabled = true }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    if (!enabled) {
      setState({ orders: [], loading: false, error: null });
      return;
    }

    setState({ orders: [], loading: true, error: null });

    fetchDeliveredOrdersForReport({ startDate, endDate })
      .then((orders) => {
        if (requestIdRef.current !== requestId) return;
        setState({ orders, loading: false, error: null });
      })
      .catch((error) => {
        if (requestIdRef.current !== requestId) return;
        setState({
          orders: [],
          loading: false,
          error: getFriendlyError(error),
        });
      });
  }, [startDate, endDate, enabled, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return { ...state, reload };
}
