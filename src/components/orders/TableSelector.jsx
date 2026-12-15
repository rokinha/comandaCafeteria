import { TABLE_NUMBERS } from '../../config/appConfig';

export function TableSelector({ selectedTable, onSelect, hint = false }) {
  return (
    <section
      className={`cc-table-selector ${hint ? 'is-hint' : ''}`}
      aria-labelledby="table-selector-title"
    >
      <div className="cc-table-selector__head">
        <div>
          <p className="cc-eyebrow">Paso 1</p>
          <h2 id="table-selector-title">Mesa</h2>
        </div>
        {selectedTable ? (
          <span className="cc-table-selector__selected">Mesa {selectedTable}</span>
        ) : (
          <span className="cc-table-selector__pending">Selecciona una mesa</span>
        )}
      </div>

      <div className="cc-table-selector__list" role="group" aria-label="Número de mesa">
        {TABLE_NUMBERS.map((table) => (
          <button
            key={table}
            type="button"
            className={`cc-table-chip ${selectedTable === table ? 'is-active' : ''}`}
            aria-pressed={selectedTable === table}
            onClick={() => onSelect(table)}
          >
            {table}
          </button>
        ))}
      </div>
    </section>
  );
}
