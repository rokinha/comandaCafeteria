import { formatCurrency } from '../../utils/currency';
import { TEMPERATURE_LABELS } from '../../utils/validation';
import { InlineAlert } from '../common/InlineAlert';
import { Modal } from '../common/Modal';

export function OrderSummaryModal({
  open,
  tableNumber,
  items,
  totals,
  submitting,
  error,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!submitting}
      title="Confirmar comanda"
      subtitle={tableNumber ? `Mesa ${tableNumber} · revisa antes de enviar` : 'Revisa antes de enviar'}
      footer={
        <>
          <button
            type="button"
            className="cc-button cc-button--ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Volver
          </button>
          <button
            type="button"
            className="cc-button cc-button--primary"
            onClick={onConfirm}
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <>
                <span className="cc-spinner cc-spinner--small" aria-hidden="true" />
                Enviando…
              </>
            ) : (
              'Enviar a cocina'
            )}
          </button>
        </>
      }
    >
      <div className="cc-summary">
        <div className="cc-summary__table">
          <span className="cc-summary__table-label">Mesa</span>
          <strong className="cc-summary__table-number">{tableNumber}</strong>
          <span className="cc-summary__meta">
            {totals.itemCount} {totals.itemCount === 1 ? 'unidad' : 'unidades'} ·{' '}
            {totals.lineCount} {totals.lineCount === 1 ? 'producto' : 'productos'}
          </span>
        </div>

        <ul className="cc-summary__list">
          {items.map((line) => (
            <li key={line.id} className="cc-summary__item">
              <div className="cc-summary__item-main">
                <span className="cc-summary__quantity">{line.quantity}×</span>
                <div>
                  <strong>{line.productName}</strong>
                  {line.temperature && (
                    <span className="cc-chip cc-chip--soft cc-chip--small">
                      {TEMPERATURE_LABELS[line.temperature]}
                    </span>
                  )}
                  {line.notes && <p className="cc-summary__notes">“{line.notes}”</p>}
                </div>
              </div>
              <span className="cc-summary__item-total">
                {formatCurrency(line.unitPrice * line.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="cc-summary__total">
          <span>Total de la comanda</span>
          <strong>{formatCurrency(totals.total)}</strong>
        </div>

        {error && (
          <InlineAlert tone="error" title="No se pudo enviar">
            {error}
          </InlineAlert>
        )}
      </div>
    </Modal>
  );
}
