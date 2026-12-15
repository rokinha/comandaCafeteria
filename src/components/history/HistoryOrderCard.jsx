import { formatCurrency } from '../../utils/currency';
import { formatOrderNumber, formatTime } from '../../utils/date';
import { TEMPERATURE_LABELS } from '../../utils/validation';
import { StatusBadge } from '../common/StatusBadge';

export function HistoryOrderCard({ order }) {
  return (
    <article className="cc-history-card">
      <header className="cc-history-card__header">
        <div>
          <span className="cc-history-card__label">Comanda</span>
          <strong className="cc-history-card__number">{formatOrderNumber(order.orderNumber)}</strong>
        </div>
        <div>
          <span className="cc-history-card__label">Mesa</span>
          <strong className="cc-history-card__table">{order.tableNumber}</strong>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <p className="cc-history-card__time">{formatTime(order.createdAt)}</p>

      <ul className="cc-history-card__items">
        {order.items?.map((item, index) => (
          <li key={`${item.productId}-${index}`}>
            <span className="cc-history-card__quantity">{item.quantity}×</span>
            <div>
              <span>{item.productName}</span>
              {item.temperature && (
                <span className="cc-chip cc-chip--soft cc-chip--small">
                  {TEMPERATURE_LABELS[item.temperature]}
                </span>
              )}
              {item.notes && <p className="cc-history-card__notes">{item.notes}</p>}
            </div>
          </li>
        ))}
      </ul>

      <footer className="cc-history-card__footer">
        <span>Total</span>
        <strong>{formatCurrency(order.total)}</strong>
      </footer>
    </article>
  );
}
