import { useMemo, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { Icon } from '../../components/common/Icon';
import { InlineAlert } from '../../components/common/InlineAlert';
import { useSalesReport } from '../../hooks/useSalesReport';
import { formatCurrency } from '../../utils/currency';
import {
  currentMonthValue,
  formatDayLong,
  todayInputValue,
} from '../../utils/date';
import {
  REPORT_MODE,
  buildSalesCsv,
  buildSalesCsvFilename,
  buildSalesReport,
  downloadCsv,
  resolveReportRange,
} from '../../utils/reports';

const MODES = [
  { id: REPORT_MODE.DAY, label: 'Día' },
  { id: REPORT_MODE.MONTH, label: 'Mes' },
  { id: REPORT_MODE.CUSTOM, label: 'Período personalizado' },
];

function formatRangeLabel(startDate, endDate, mode) {
  if (startDate === endDate) return formatDayLong(startDate);

  if (mode === REPORT_MODE.MONTH) {
    const [year, month] = startDate.split('-').map(Number);
    const label = new Intl.DateTimeFormat('es-CL', {
      timeZone: 'UTC',
      month: 'long',
      year: 'numeric',
    }).format(new Date(Date.UTC(year, month - 1, 15)));

    return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
  }

  return `${formatDayLong(startDate)} al ${formatDayLong(endDate)}`;
}

export function ReportsPage() {
  const today = todayInputValue();
  const [mode, setMode] = useState(REPORT_MODE.DAY);
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState(() => currentMonthValue());
  const [customStart, setCustomStart] = useState(today);
  const [customEnd, setCustomEnd] = useState(today);

  const rangeResult = useMemo(() => {
    try {
      return {
        range: resolveReportRange({
          mode,
          day,
          month,
          startDate: customStart,
          endDate: customEnd,
        }),
        error: null,
      };
    } catch (error) {
      return {
        range: null,
        error: error.message,
      };
    }
  }, [mode, day, month, customStart, customEnd]);

  const { orders, loading, error, reload } = useSalesReport({
    startDate: rangeResult.range?.startDate ?? '',
    endDate: rangeResult.range?.endDate ?? '',
    enabled: Boolean(rangeResult.range),
  });

  const report = useMemo(() => buildSalesReport(orders), [orders]);

  function handleExport() {
    if (!rangeResult.range) return;

    const csv = buildSalesCsv(orders);
    const filename = buildSalesCsvFilename(
      rangeResult.range.startDate,
      rangeResult.range.endDate,
    );
    downloadCsv(filename, csv);
  }

  const rangeLabel = rangeResult.range
    ? formatRangeLabel(rangeResult.range.startDate, rangeResult.range.endDate, mode)
    : 'Período no válido';

  return (
    <div className="cc-page cc-reports-page">
      <header className="cc-history-hero">
        <div>
          <p className="cc-eyebrow">Reportes</p>
          <h1>Ventas</h1>
          <p className="cc-history-hero__date">
            {rangeLabel} · Solo comandas entregadas
          </p>
        </div>
        <div className="cc-history-hero__summary">
          <span>Total vendido</span>
          <strong>{formatCurrency(report.totalSold)}</strong>
          <small>Calculado solo con comandas DELIVERED</small>
        </div>
      </header>

      <section className="cc-report-filters" aria-label="Filtros del reporte de ventas">
        <div className="cc-report-modes" role="group" aria-label="Tipo de período">
          {MODES.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`cc-button cc-button--small ${
                mode === option.id ? 'cc-button--primary' : 'cc-button--ghost'
              }`}
              aria-pressed={mode === option.id}
              onClick={() => setMode(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="cc-report-fields">
          {mode === REPORT_MODE.DAY && (
            <div className="cc-field">
              <label htmlFor="report-day">Fecha</label>
              <input
                id="report-day"
                type="date"
                value={day}
                max={today}
                onChange={(event) => {
                  if (event.target.value) setDay(event.target.value);
                }}
              />
              <small className="cc-field__hint">{formatDayLong(day)}</small>
            </div>
          )}

          {mode === REPORT_MODE.MONTH && (
            <div className="cc-field">
              <label htmlFor="report-month">Mes</label>
              <input
                id="report-month"
                type="month"
                value={month}
                max={currentMonthValue()}
                onChange={(event) => {
                  if (event.target.value) setMonth(event.target.value);
                }}
              />
              <small className="cc-field__hint">Ventas de todo el mes seleccionado</small>
            </div>
          )}

          {mode === REPORT_MODE.CUSTOM && (
            <>
              <div className="cc-field">
                <label htmlFor="report-start">Fecha inicial</label>
                <input
                  id="report-start"
                  type="date"
                  value={customStart}
                  max={today}
                  onChange={(event) => {
                    if (event.target.value) setCustomStart(event.target.value);
                  }}
                />
              </div>
              <div className="cc-field">
                <label htmlFor="report-end">Fecha final</label>
                <input
                  id="report-end"
                  type="date"
                  value={customEnd}
                  max={today}
                  onChange={(event) => {
                    if (event.target.value) setCustomEnd(event.target.value);
                  }}
                />
              </div>
            </>
          )}
        </div>

        {rangeResult.error && (
          <InlineAlert tone="error" title="Período inválido">
            {rangeResult.error}
          </InlineAlert>
        )}
      </section>

      {error && (
        <InlineAlert tone="error" title="No se pudo cargar el reporte" onRetry={reload}>
          {error}
        </InlineAlert>
      )}

      {loading ? (
        <div className="cc-history-skeleton" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>
      ) : (
        <>
          <div className="cc-report-summary">
            <article className="cc-report-stat">
              <span>Total vendido</span>
              <strong>{formatCurrency(report.totalSold)}</strong>
              <small>Comandas entregadas del período</small>
            </article>
            <article className="cc-report-stat">
              <span>Comandas entregadas</span>
              <strong>{report.deliveredOrderCount}</strong>
              <small>No incluye pendientes, en preparación ni listas</small>
            </article>
            <article className="cc-report-stat">
              <span>Unidades vendidas</span>
              <strong>{report.totalUnits}</strong>
              <small>Suma de cantidades de productos</small>
            </article>
          </div>

          <section className="cc-report-section" aria-labelledby="report-products-title">
            <div className="cc-report-section__head">
              <div>
                <p className="cc-eyebrow">Detalle</p>
                <h2 id="report-products-title">Productos vendidos</h2>
                <p className="cc-report-section__hint">
                  Ordenados de mayor a menor cantidad de unidades.
                </p>
              </div>
              <button
                type="button"
                className="cc-button cc-button--primary cc-button--small"
                onClick={handleExport}
                disabled={loading || Boolean(error) || Boolean(rangeResult.error) || orders.length === 0}
              >
                Descargar CSV
              </button>
            </div>

            {report.products.length === 0 ? (
              <EmptyState
                icon={<Icon name="history" size={28} />}
                title="No hay ventas entregadas en este período"
                description="Las comandas pendientes, en preparación o listas no se incluyen en el reporte."
              />
            ) : (
              <div className="cc-history-table-container">
                <div className="cc-history-table-wrap">
                  <table className="cc-history-table">
                    <caption className="visually-hidden">
                      Unidades y ventas por producto en el período seleccionado
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Producto</th>
                        <th scope="col" className="cc-history-table__number">
                          Unidades
                        </th>
                        <th scope="col" className="cc-history-table__number">
                          Total vendido
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.products.map((product) => (
                        <tr key={product.productId || product.productName}>
                          <td>{product.productName}</td>
                          <td className="cc-history-table__number">{product.quantity}</td>
                          <td className="cc-history-table__number">
                            {formatCurrency(product.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
