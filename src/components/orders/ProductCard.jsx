import { formatCurrency } from '../../utils/currency';
import { Icon } from '../common/Icon';

export function ProductCard({ product, onSelect }) {
  const isAvailable = product.available !== false;

  return (
    <button
      type="button"
      className={`cc-product ${!isAvailable ? 'is-unavailable' : ''}`}
      onClick={() => onSelect(product)}
      disabled={!isAvailable}
      aria-label={
        isAvailable
          ? `Agregar ${product.name}, ${formatCurrency(product.price)}`
          : `${product.name} agotado`
      }
    >
      <span className="cc-product__head">
        <span className="cc-product__name">{product.name}</span>
        <span className="cc-product__price">{formatCurrency(product.price)}</span>
      </span>

      {product.description && <span className="cc-product__description">{product.description}</span>}

      <span className="cc-product__foot">
        <span className="cc-product__tags">
          {product.allowsTemperatureSelection && (
            <span className="cc-chip cc-chip--soft">Caliente o frío</span>
          )}
          {!isAvailable && <span className="cc-chip cc-chip--muted">Agotado</span>}
        </span>
        {isAvailable && (
          <span className="cc-product__add" aria-hidden="true">
            <Icon name="plus" size={17} />
          </span>
        )}
      </span>
    </button>
  );
}
