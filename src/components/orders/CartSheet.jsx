import { useState } from 'react';
import { formatCurrency } from '../../utils/currency';
import { CartLine } from './CartLine';
import { EmptyState } from '../common/EmptyState';
import { Icon } from '../common/Icon';
import { Modal } from '../common/Modal';

export function CartSheet({
  open,
  tableNumber,
  items,
  totals,
  onClose,
  onQuantityChange,
  onNotesChange,
  onRemove,
  onReview,
}) {
  const [editingNotesId, setEditingNotesId] = useState(null);

  function handleClose() {
    setEditingNotesId(null);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={tableNumber ? `Comanda · Mesa ${tableNumber}` : 'Comanda'}
      subtitle="Ajusta cantidades y observaciones antes de enviar."
      size="lg"
      footer={
        items.length > 0 ? (
          <>
            <div className="cc-modal-total">
              <span>Total</span>
              <strong>{formatCurrency(totals.total)}</strong>
            </div>
            <button
              type="button"
              className="cc-button cc-button--primary"
              onClick={() => {
                setEditingNotesId(null);
                onReview();
              }}
            >
              Revisar y enviar
              <Icon name="chevronLeft" size={18} className="cc-button__icon-flip" />
            </button>
          </>
        ) : (
          <button type="button" className="cc-button cc-button--ghost" onClick={handleClose}>
            Volver a la carta
          </button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Tu comanda está vacía"
          description="Selecciona productos de la carta para comenzar."
          icon={<Icon name="cart" size={26} />}
        />
      ) : (
        <>
          <div className="cc-cart-summary">
            <span>
              {totals.lineCount} {totals.lineCount === 1 ? 'producto' : 'productos'}
            </span>
            <span>
              {totals.itemCount} {totals.itemCount === 1 ? 'unidad' : 'unidades'}
            </span>
          </div>

          <ul className="cc-cart-lines">
            {items.map((line) => (
              <CartLine
                key={line.id}
                line={line}
                editingNotes={editingNotesId === line.id}
                onToggleNotes={() =>
                  setEditingNotesId((current) => (current === line.id ? null : line.id))
                }
                onQuantityChange={(quantity) => onQuantityChange(line.id, quantity)}
                onNotesChange={(notes) => onNotesChange(line.id, notes)}
                onRemove={() => onRemove(line.id)}
              />
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
