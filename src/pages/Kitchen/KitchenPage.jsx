import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../../config/appConfig';
import { ORDER_STATUS } from '../../constants/orderStatus';
import { useActiveOrders } from '../../hooks/useActiveOrders';
import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { useNotificationSound } from '../../hooks/useNotificationSound';
import { useNow } from '../../hooks/useNow';
import { updateOrderStatus } from '../../services/orders/orderService';
import { formatCurrency } from '../../utils/currency';
import { formatOrderNumber, formatTime } from '../../utils/date';
import { getFriendlyError } from '../../utils/errors';
import { InlineAlert } from '../../components/common/InlineAlert';
import { Toast } from '../../components/common/Toast';
import { OrderCard } from '../../components/kitchen/OrderCard';
import { SoundToggle } from '../../components/kitchen/SoundToggle';

const BOARD_COLUMNS = [
  {
    status: ORDER_STATUS.PENDING,
    label: 'Pendientes',
    hint: 'Esperando preparación',
    empty: 'No hay comandas esperando.',
  },
  {
    status: ORDER_STATUS.PREPARING,
    label: 'En preparación',
    hint: 'En la barra',
    empty: 'Nada en preparación por ahora.',
  },
  {
    status: ORDER_STATUS.READY,
    label: 'Listos',
    hint: 'Para entregar',
    empty: 'Sin comandas listas.',
  },
];

export function KitchenPage() {
  const [soundEnabled, setSoundEnabled] = useLocalStorageState(
    APP_CONFIG.sound.storageKey,
    APP_CONFIG.sound.defaultEnabled,
  );
  const [newOrderBatch, setNewOrderBatch] = useState([]);
  const [newOrderIds, setNewOrderIds] = useState([]);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const now = useNow(30000);
  const { play, unlock } = useNotificationSound();
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const handleNewOrders = useCallback(
    (addedOrders) => {
      if (addedOrders.length === 0) return;

      if (soundEnabledRef.current) play();
      setNewOrderBatch(addedOrders);
      setNewOrderIds(addedOrders.map((order) => order.id));
    },
    [play],
  );

  const { orders, loading, error } = useActiveOrders({ onNewOrders: handleNewOrders });

  // Desbloquea el audio del navegador con la primera interacción.
  useEffect(() => {
    if (!soundEnabled) return undefined;

    const handleInteraction = () => unlock();
    window.addEventListener('pointerdown', handleInteraction, { once: true });

    return () => window.removeEventListener('pointerdown', handleInteraction);
  }, [soundEnabled, unlock]);

  useEffect(() => {
    if (newOrderBatch.length === 0) return undefined;

    const timer = window.setTimeout(() => {
      setNewOrderBatch([]);
      setNewOrderIds([]);
    }, 10000);

    return () => window.clearTimeout(timer);
  }, [newOrderBatch]);

  useEffect(() => {
    if (newOrderBatch.length === 0) return undefined;

    const previousTitle = document.title;
    document.title = `(${newOrderBatch.length}) Nueva comanda · ${APP_CONFIG.name}`;

    return () => {
      document.title = previousTitle;
    };
  }, [newOrderBatch]);

  const counts = {
    [ORDER_STATUS.PENDING]: orders.filter((order) => order.status === ORDER_STATUS.PENDING).length,
    [ORDER_STATUS.PREPARING]: orders.filter((order) => order.status === ORDER_STATUS.PREPARING)
      .length,
    [ORDER_STATUS.READY]: orders.filter((order) => order.status === ORDER_STATUS.READY).length,
  };

  function handleToggleSound() {
    if (!soundEnabled) unlock();
    setSoundEnabled((current) => !current);
  }

  async function handleAdvance(order, nextStatus) {
    if (updatingId) return;

    setUpdatingId(order.id);
    setActionError('');

    try {
      await updateOrderStatus(order.id, nextStatus);
    } catch (errorUpdate) {
      setActionError(getFriendlyError(errorUpdate));
    } finally {
      setUpdatingId(null);
    }
  }

  const toastOrder = newOrderBatch[0];

  return (
    <div className="cc-page cc-kitchen-page">
      <header className="cc-kitchen-hero">
        <div>
          <p className="cc-eyebrow">Panel de comandas</p>
          <h1>Comandas en vivo</h1>
          <p className="cc-kitchen-hero__summary">
            {loading
              ? 'Conectando…'
              : `${orders.length} ${orders.length === 1 ? 'comanda activa' : 'comandas activas'} · ${counts[ORDER_STATUS.READY]} ${counts[ORDER_STATUS.READY] === 1 ? 'lista' : 'listas'} para entregar`}
          </p>
        </div>

        <div className="cc-kitchen-hero__actions">
          <span className={`cc-live ${error ? 'is-offline' : ''}`}>
            <span className="cc-live__dot" aria-hidden="true" />
            {error ? 'Sin conexión' : 'En vivo'}
          </span>
          <span className="cc-kitchen-hero__clock">{formatTime(now)}</span>
          <SoundToggle enabled={soundEnabled} onToggle={handleToggleSound} />
        </div>
      </header>

      {error && (
        <InlineAlert tone="error" title="No se pudieron sincronizar las comandas">
          {error}
        </InlineAlert>
      )}

      {actionError && (
        <InlineAlert
          tone="error"
          title="No se pudo actualizar el estado"
          onRetry={() => setActionError('')}
        >
          {actionError}
        </InlineAlert>
      )}

      <div className="cc-board">
        {BOARD_COLUMNS.map((column) => {
          const columnOrders = orders.filter((order) => order.status === column.status);
          const columnId = `board-${column.status.toLowerCase()}`;

          return (
            <section
              key={column.status}
              className={`cc-board__column cc-board__column--${column.status.toLowerCase()}`}
              aria-labelledby={columnId}
            >
              <header className="cc-board__head">
                <div className="cc-board__title">
                  <span className="cc-board__dot" aria-hidden="true" />
                  <h2 id={columnId}>{column.label}</h2>
                </div>
                <span className="cc-board__count" aria-label={`${columnOrders.length} comandas`}>
                  {columnOrders.length}
                </span>
              </header>
              <p className="cc-board__hint">{column.hint}</p>

              <div className="cc-board__body">
                {loading ? (
                  Array.from({ length: 2 }).map((_, index) => (
                    <div key={index} className="cc-order-skeleton" aria-hidden="true" />
                  ))
                ) : columnOrders.length === 0 ? (
                  <p className="cc-board__empty">{column.empty}</p>
                ) : (
                  columnOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      now={now}
                      updating={updatingId === order.id}
                      isNew={newOrderIds.includes(order.id)}
                      onAdvance={handleAdvance}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      <p className="cc-kitchen-footnote">
        Las comandas entregadas salen de este panel y quedan disponibles en Reportes.
      </p>

      {toastOrder && (
        <Toast
          tone="info"
          title={
            newOrderBatch.length === 1
              ? `Nueva comanda ${formatOrderNumber(toastOrder.orderNumber)}`
              : `${newOrderBatch.length} nuevas comandas`
          }
          message={
            newOrderBatch.length === 1
              ? `Mesa ${toastOrder.tableNumber} · ${formatCurrency(toastOrder.total)}`
              : 'Revisa las tarjetas resaltadas.'
          }
          onClose={() => {
            setNewOrderBatch([]);
            setNewOrderIds([]);
          }}
        />
      )}
    </div>
  );
}
