import { useMemo, useState } from 'react'
import { listUsers } from '../../api/auth'
import { useOrders } from '../../context/OrdersContext'
import { orderStatusLabels, type OrderStatus } from '../../types/order'
import { formatCurrency } from '../../utils/currency'

const statuses = Object.keys(orderStatusLabels) as OrderStatus[]

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function OrdersAdmin() {
  const { allOrders, setOrderStatus, deleteOrder } = useOrders()
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const names = useMemo(
    () => new Map(listUsers().map((u) => [u.id, u.name])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allOrders],
  )

  return (
    <section aria-labelledby="admin-pedidos">
      <div className="admin-toolbar">
        <h2 id="admin-pedidos">Pedidos</h2>
        <span className="results-count">{allOrders.length} no total</span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Cliente</th>
              <th scope="col">Itens</th>
              <th scope="col" className="num">
                Total
              </th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {allOrders.map((o) => (
              <tr key={o.id}>
                <td>
                  <strong className="catalog-no">#{o.id.replace('ord-', '')}</strong>
                  <span className="catalog-no">{formatDate(o.createdAt)}</span>
                </td>
                <td>{names.get(o.userId) ?? 'Usuário removido'}</td>
                <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                <td className="num">{formatCurrency(o.total)}</td>
                <td>
                  <select
                    className="admin-select"
                    aria-label={`Status do pedido ${o.id.replace('ord-', '')}`}
                    value={o.status}
                    onChange={(e) => setOrderStatus(o.id, e.target.value as OrderStatus)}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {orderStatusLabels[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="actions">
                  {confirmId === o.id ? (
                    <>
                      <button
                        type="button"
                        className="text-link danger"
                        onClick={() => {
                          deleteOrder(o.id)
                          setConfirmId(null)
                        }}
                      >
                        Confirmar remoção
                      </button>
                      <button type="button" className="text-link" onClick={() => setConfirmId(null)}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button type="button" className="text-link" onClick={() => setConfirmId(o.id)}>
                      Remover
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {allOrders.length === 0 && <p className="admin-empty">Nenhum pedido registrado.</p>}
      </div>
    </section>
  )
}
