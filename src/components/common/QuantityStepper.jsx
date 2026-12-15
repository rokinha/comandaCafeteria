import { Icon } from './Icon';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  disabled = false,
  size = 'md',
  label = 'Cantidad',
}) {
  return (
    <div className={`cc-stepper cc-stepper--${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="cc-stepper__button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Disminuir cantidad"
      >
        <Icon name="minus" size={16} />
      </button>
      <span className="cc-stepper__value" aria-live="polite" aria-label={`${label}: ${value}`}>
        {value}
      </span>
      <button
        type="button"
        className="cc-stepper__button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Aumentar cantidad"
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
