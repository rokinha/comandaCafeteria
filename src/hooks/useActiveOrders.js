import { useEffect, useRef, useState } from 'react';
import { subscribeActiveOrders } from '../services/orders/orderService';
import { getFriendlyError } from '../utils/errors';

/**
 * Escucha únicamente las comandas activas (pendientes, en preparación y
 * listas). Las entregadas salen del listener y se consultan en el historial.
 */
export function useActiveOrders({ onNewOrders } = {}) {
  const [state, setState] = useState({ orders: [], loading: true, error: null });
  const knownIdsRef = useRef(null);
  const onNewOrdersRef = useRef(onNewOrders);

  useEffect(() => {
    onNewOrdersRef.current = onNewOrders;
  }, [onNewOrders]);

  useEffect(() => {
    knownIdsRef.current = null;
    setState({ orders: [], loading: true, error: null });

    const unsubscribe = subscribeActiveOrders(
      (orders) => {
        const currentIds = new Set(orders.map((order) => order.id));

        if (knownIdsRef.current === null) {
          knownIdsRef.current = currentIds;
        } else {
          const added = orders.filter(
            (order) => !knownIdsRef.current.has(order.id) && order.status === 'PENDING',
          );

          knownIdsRef.current = currentIds;

          if (added.length > 0) {
            onNewOrdersRef.current?.(added);
          }
        }

        setState({ orders, loading: false, error: null });
      },
      (error) => {
        setState((current) => ({
          ...current,
          loading: false,
          error: getFriendlyError(error),
        }));
      },
    );

    return unsubscribe;
  }, []);

  return state;
}
