import { ORDER_STATUS } from '../../constants/orderStatus';

const FILTERS = [
  { id: 'ALL', label: 'Todas' },
  { id: ORDER_STATUS.PENDING, label: 'Pendientes' },
  { id: ORDER_STATUS.PREPARING, label: 'En preparación' },
  { id: ORDER_STATUS.READY, label: 'Listas' },
];

export function KitchenFilters({ activeFilter, onChange, counts }) {
  return (
    <nav className="cc-kitchen-filters" aria-label="Filtrar comandas por estado">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={`cc-kitchen-filter ${activeFilter === filter.id ? 'is-active' : ''}`}
          aria-pressed={activeFilter === filter.id}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
          <span className="cc-kitchen-filter__count">{counts[filter.id] ?? 0}</span>
        </button>
      ))}
    </nav>
  );
}
