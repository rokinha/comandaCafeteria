import { formatCurrency } from '../../utils/currency';
import { formatOrderNumber, formatTime } from '../../utils/date';
import { TEMPERATURE_LABELS } from '../../utils/validation';
import { StatusBadge } from '../common/StatusBadge';

export function HistoryTable({ orders }) {
  return (
    <div className="cc-history-table-wrap">
      <table className="cc-history-table">
        <caption className="visually-hidden">Comandas del día seleccionado</caption>
        <thead>
          <tr>
            <th scope="col">Comanda</th>
            <th scope="col">Mesa</th>
            <th scope="col">Hora</th>
            <th scope="col">Productos</th>
            <th scope="col" className="cc-history-table__number">
              Total
            </th>
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="cc-history-table__order">{formatOrderNumber(order.orderNumber)}</td>
              <td>
                <span className="cc-history-table__table">Mesa {order.tableNumber}</span>
              </td>
              <td>{formatTime(order.createdAt)}</td>
              <td>
                <ul className="cc-history-table__items">
                  {order.items?.map((item, index) => (
                    <li key={`${item.productId}-${index}`}>
                      <span>{item.quantity}×</span> {item.productName}
                      {item.temperature && (
                        <span className="cc-history-table__temperature">
                          {' '}
                          ({TEMPERATURE_LABELS[item.temperature]})
                        </span>
                      )}
                      {item.notes && <em className="cc-history-table__notes"> · {item.notes}</em>}
                    </li>
                  ))}
                </ul>
              </td>
              <td className="cc-history-table__number">{formatCurrency(order.total)}</td>
              <td>
                <StatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
