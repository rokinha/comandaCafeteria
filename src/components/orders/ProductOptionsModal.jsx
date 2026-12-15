import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../../config/appConfig';
import { formatCurrency } from '../../utils/currency';
import {
  isValidTemperature,
  TEMPERATURE,
  TEMPERATURE_LABELS,
} from '../../utils/validation';
import { InlineAlert } from '../common/InlineAlert';
import { Modal } from '../common/Modal';
import { QuantityStepper } from '../common/QuantityStepper';

export function ProductOptionsModal({ product, open, onClose, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [temperature, setTemperature] = useState(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    setQuantity(1);
    setTemperature(null);
    setNotes('');
    setError('');
  }, [open, product?.id]);

  if (!product) return null;

  const requiresTemperature = Boolean(product.allowsTemperatureSelection);
  const canAdd = !requiresTemperature || isValidTemperature(temperature);
  const lineTotal = product.price * quantity;

  function handleAdd() {
    if (!canAdd) {
      setError('Selecciona caliente o frío para continuar.');
      return;
    }

    try {
      onAdd({ quantity, temperature, notes });
    } catch (addError) {
      setError(addError.message);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product.name}
      subtitle={product.description || 'Personaliza la línea antes de agregarla.'}
      footer={
        <>
          <button type="button" className="cc-button cc-button--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="cc-button cc-button--primary"
            onClick={handleAdd}
            disabled={!canAdd}
          >
            Agregar · {formatCurrency(lineTotal)}
          </button>
        </>
      }
    >
      <div className="cc-product-modal">
        <div className="cc-product-modal__price">
          <span>Precio unitario</span>
          <strong>{formatCurrency(product.price)}</strong>
        </div>

        {requiresTemperature && (
          <fieldset className="cc-field cc-field--fieldset">
            <legend>
              Temperatura <span className="cc-required">Obligatorio</span>
            </legend>
            <div className="cc-segmented" role="group" aria-label="Temperatura de preparación">
              {[TEMPERATURE.HOT, TEMPERATURE.COLD].map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`cc-segmented__option ${temperature === option ? 'is-active' : ''}`}
                  aria-pressed={temperature === option}
                  onClick={() => {
                    setTemperature(option);
                    setError('');
                  }}
                >
                  {TEMPERATURE_LABELS[option]}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="cc-field cc-field--inline">
          <span className="cc-field__label">Cantidad</span>
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={APP_CONFIG.orders.maxQuantityPerItem}
            label={`Cantidad de ${product.name}`}
          />
        </div>

        <div className="cc-field">
          <label htmlFor="product-notes">
            Observación <span className="cc-field__optional">(opcional)</span>
          </label>
          <textarea
            id="product-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={APP_CONFIG.orders.maxNotesLength}
            rows={3}
            placeholder="Ej.: sin azúcar, leche deslactosada, bien caliente…"
          />
          <small className="cc-field__counter">
            {notes.length}/{APP_CONFIG.orders.maxNotesLength}
          </small>
        </div>

        {error && (
          <InlineAlert tone="error" title="Revisa la línea">
            {error}
          </InlineAlert>
        )}
      </div>
    </Modal>
  );
}
