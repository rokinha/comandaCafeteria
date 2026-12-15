import { useEffect, useRef } from 'react';
import { APP_CONFIG } from '../../config/appConfig';
import { calculateLineSubtotal, formatCurrency } from '../../utils/currency';
import { TEMPERATURE_LABELS } from '../../utils/validation';
import { Icon } from '../common/Icon';
import { QuantityStepper } from '../common/QuantityStepper';

export function CartLine({
  line,
  editingNotes,
  onToggleNotes,
  onQuantityChange,
  onNotesChange,
  onRemove,
}) {
  const notesRef = useRef(null);

  useEffect(() => {
    if (editingNotes) notesRef.current?.focus();
  }, [editingNotes]);

  return (
    <li className="cc-cart-line">
      <div className="cc-cart-line__content">
        <div className="cc-cart-line__top">
          <div>
            <h3 className="cc-cart-line__name">{line.productName}</h3>
            <p className="cc-cart-line__unit">
              {formatCurrency(line.unitPrice)} c/u
              {line.temperature && (
                <span className="cc-chip cc-chip--soft cc-chip--small">
                  {TEMPERATURE_LABELS[line.temperature]}
                </span>
              )}
            </p>
          </div>
          <strong className="cc-cart-line__subtotal">
            {formatCurrency(calculateLineSubtotal(line.unitPrice, line.quantity))}
          </strong>
        </div>

        {!editingNotes && line.notes && (
          <p className="cc-cart-line__notes">
            <span>Observación:</span> {line.notes}
          </p>
        )}

        {editingNotes && (
          <div className="cc-cart-line__notes-editor">
            <label htmlFor={`notes-${line.id}`}>Observación para cocina</label>
            <textarea
              id={`notes-${line.id}`}
              ref={notesRef}
              value={line.notes}
              onChange={(event) => onNotesChange(event.target.value)}
              maxLength={APP_CONFIG.orders.maxNotesLength}
              rows={2}
              placeholder="Ej.: sin azúcar, sin hielo…"
            />
            <div className="cc-cart-line__notes-actions">
              <small>
                {line.notes.length}/{APP_CONFIG.orders.maxNotesLength}
              </small>
              <button type="button" className="cc-link-button" onClick={onToggleNotes}>
                Listo
              </button>
            </div>
          </div>
        )}

        <div className="cc-cart-line__actions">
          <QuantityStepper
            value={line.quantity}
            onChange={onQuantityChange}
            max={APP_CONFIG.orders.maxQuantityPerItem}
            size="sm"
            label={`Cantidad de ${line.productName}`}
          />

          {!editingNotes && (
            <button type="button" className="cc-link-button" onClick={onToggleNotes}>
              {line.notes ? 'Editar observación' : 'Agregar observación'}
            </button>
          )}

          <button
            type="button"
            className="cc-icon-btn cc-icon-btn--danger"
            onClick={onRemove}
            aria-label={`Eliminar ${line.productName}`}
            title="Eliminar"
          >
            <Icon name="trash" size={17} />
          </button>
        </div>
      </div>
    </li>
  );
}
