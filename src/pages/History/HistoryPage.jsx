import { useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { Icon } from '../../components/common/Icon';
import { InlineAlert } from '../../components/common/InlineAlert';
import { HistoryFilters } from '../../components/history/HistoryFilters';
import { HistoryOrderCard } from '../../components/history/HistoryOrderCard';
import { HistoryTable } from '../../components/history/HistoryTable';
import { useOrderHistory } from '../../hooks/useOrderHistory';
import { formatCurrency } from '../../utils/currency';
import { formatDayLong, todayInputValue } from '../../utils/date';

export function HistoryPage() {
  const [date, setDate] = useState(() => todayInputValue());
  const [tableNumber, setTableNumber] = useState(null);
  const { orders, loading, loadingMore, error, hasMore, loadMore, reload } = useOrderHistory({
    date,
    tableNumber,
  });

  const loadedTotal = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  return (
    <div className="cc-page cc-history-page">
      <header className="cc-history-hero">
        <div>
          <p className="cc-eyebrow">Reportes</p>
          <h1>Comandas del día</h1>
          <p className="cc-history-hero__date">
            {formatDayLong(date)}
            {tableNumber ? ` · Mesa ${tableNumber}` : ' · Todas las mesas'}
          </p>
        </div>
        <div className="cc-history-hero__summary">
          <span>
            {orders.length} {orders.length === 1 ? 'comanda cargada' : 'comandas cargadas'}
          </span>
          <strong>{formatCurrency(loadedTotal)}</strong>
          <small>Total de las comandas cargadas</small>
        </div>
      </header>

      <HistoryFilters
        date={date}
        tableNumber={tableNumber}
        onDateChange={(nextDate) => {
          if (!nextDate) return;
          setDate(nextDate);
        }}
        onTableChange={setTableNumber}
      />

      {error && (
        <InlineAlert tone="error" title="No se pudo cargar el historial" onRetry={reload}>
          {error}
        </InlineAlert>
      )}

      {loading ? (
        <div className="cc-history-skeleton" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Icon name="history" size={28} />}
          title="No hay comandas para mostrar"
          description={
            tableNumber
              ? `No se registraron comandas de la mesa ${tableNumber} en esta fecha.`
              : 'No se registraron comandas en esta fecha.'
          }
        />
      ) : (
        <>
          <div className="cc-history-table-container">
            <HistoryTable orders={orders} />
          </div>

          <div className="cc-history-cards">
            {orders.map((order) => (
              <HistoryOrderCard key={order.id} order={order} />
            ))}
          </div>

          {hasMore && (
            <div className="cc-history-more">
              <button
                type="button"
                className="cc-button cc-button--ghost"
                onClick={loadMore}
                disabled={loadingMore}
                aria-busy={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <span className="cc-spinner cc-spinner--small" aria-hidden="true" />
                    Cargando…
                  </>
                ) : (
                  'Cargar más comandas'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
