import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES } from '../../constants/orderStatus';

export function StatusBadge({ status, className = '' }) {
  return (
    <span className={`cc-status cc-status--${ORDER_STATUS_TONES[status] ?? 'neutral'} ${className}`}>
      <span className="cc-status__dot" aria-hidden="true" />
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
