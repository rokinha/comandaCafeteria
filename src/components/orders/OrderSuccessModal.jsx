import { formatCurrency } from '../../utils/currency';
import { formatOrderNumber } from '../../utils/date';
import { Icon } from '../common/Icon';
import { Modal } from '../common/Modal';

export function OrderSuccessModal({ order, onClose }) {
  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title="Comanda enviada"
      footer={
        <button type="button" className="cc-button cc-button--primary" onClick={onClose}>
          Seguir tomando pedidos
        </button>
      }
    >
      {order && (
        <div className="cc-success">
          <span className="cc-success__icon" aria-hidden="true">
            <Icon name="check" size={32} />
          </span>
          <h3>{formatOrderNumber(order.orderNumber)}</h3>
          <p className="cc-success__message">
            La comanda de la <strong>mesa {order.tableNumber}</strong> ya está en cocina.
          </p>
          <div className="cc-success__meta">
            <span>Total {formatCurrency(order.total)}</span>
            <span>La mesa queda seleccionada</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
