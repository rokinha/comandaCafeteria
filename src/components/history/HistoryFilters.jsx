import { TABLE_NUMBERS } from '../../config/appConfig';
import { formatDayLong, todayInputValue } from '../../utils/date';

export function HistoryFilters({ date, tableNumber, onDateChange, onTableChange }) {
  return (
    <section className="cc-history-filters" aria-label="Filtros del historial">
      <div className="cc-field">
        <label htmlFor="history-date">Fecha</label>
        <div className="cc-history-filters__date">
          <input
            id="history-date"
            type="date"
            value={date}
            max={todayInputValue()}
            onChange={(event) => onDateChange(event.target.value)}
          />
          <button
            type="button"
            className="cc-button cc-button--ghost cc-button--small"
            onClick={() => onDateChange(todayInputValue())}
          >
            Hoy
          </button>
        </div>
        <small className="cc-field__hint">{formatDayLong(date)}</small>
      </div>

      <div className="cc-field">
        <label htmlFor="history-table">Mesa</label>
        <select
          id="history-table"
          value={tableNumber ?? ''}
          onChange={(event) => onTableChange(event.target.value ? Number(event.target.value) : null)}
        >
          <option value="">Todas las mesas</option>
          {TABLE_NUMBERS.map((table) => (
            <option key={table} value={table}>
              Mesa {table}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
