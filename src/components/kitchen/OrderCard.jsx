import { STATUS_ACTIONS } from '../../constants/orderStatus';
import { formatCurrency } from '../../utils/currency';
import { formatElapsed, formatOrderNumber, formatTime, toDate } from '../../utils/date';
import { TEMPERATURE_LABELS } from '../../utils/validation';
import { Icon } from '../common/Icon';
import { StatusBadge } from '../common/StatusBadge';

function getAge(minutes) {
  if (minutes >= 15) return 'late';
  if (minutes >= 8) return 'warn';
  return 'fresh';
}

function getActionTone(status) {
  if (status === 'READY') return 'success';
  if (status === 'PREPARING') return 'gold';
  return 'primary';
}

export function OrderCard({ order, now, updating, isNew, onAdvance }) {
  const createdAt = toDate(order.createdAt);
  const minutes = createdAt
    ? Math.max(0, Math.floor((now.getTime() - createdAt.getTime()) / 60000))
    : 0;
  const age = getAge(minutes);
  const action = STATUS_ACTIONS[order.status];

  return (
    <article
      className={`cc-order-card cc-order-card--${order.status.toLowerCase()} cc-order-card--age-${age} ${isNew ? 'is-new' : ''}`}
      aria-label={`Comanda ${formatOrderNumber(order.orderNumber)}, mesa ${order.tableNumber}`}
    >
      <header className="cc-order-card__header">
        <div className="cc-order-card__table">
          <span>Mesa</span>
          <strong>{order.tableNumber}</strong>
        </div>
        <div className="cc-order-card__number">
          <span>Comanda</span>
          <strong>{formatOrderNumber(order.orderNumber)}</strong>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="cc-order-card__time">
        <span>
          <Icon name="history" size={15} /> {formatTime(order.createdAt)}
        </span>
        <span className={`cc-order-card__elapsed cc-order-card__elapsed--${age}`}>
          {formatElapsed(order.createdAt, now)}
        </span>
      </div>

      <ul className="cc-order-card__items">
        {order.items?.map((item, index) => (
          <li key={`${item.productId}-${index}`} className="cc-order-item">
            <span className="cc-order-item__quantity">{item.quantity}×</span>
            <div className="cc-order-item__content">
              <div className="cc-order-item__name">
                <strong>{item.productName}</strong>
                {item.temperature && (
                  <span className="cc-chip cc-chip--soft cc-chip--small">
                    {TEMPERATURE_LABELS[item.temperature]}
                  </span>
                )}
              </div>
              {item.notes && (
                <p className="cc-order-item__notes">
                  <span>Observación:</span> {item.notes}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <footer className="cc-order-card__footer">
        <div className="cc-order-card__total">
          <span>Total</span>
          <strong>{formatCurrency(order.total)}</strong>
        </div>
        {action && (
          <button
            type="button"
            className={`cc-button cc-button--${getActionTone(order.status)} cc-button--block cc-order-card__action`}
            onClick={() => onAdvance(order, action.next)}
            disabled={updating}
            aria-busy={updating}
          >
            {updating ? (
              <>
                <span className="cc-spinner cc-spinner--small" aria-hidden="true" />
                Actualizando…
              </>
            ) : (
              action.label
            )}
          </button>
        )}
      </footer>
    </article>
  );
}
