import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { PlateImage } from '../components/PlateImage'
import { Icon } from '../components/Icon'
import { useOrders } from '../context/OrdersContext'
import { orderStatusLabels } from '../types/order'
import { formatCurrency } from '../utils/currency'

const AUTH_STORAGE_KEY = 'electro-store:auth-user'

function isAuthenticatedInStorage(): boolean {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export const Route = createFileRoute('/orders')({
  beforeLoad: () => {
    if (!isAuthenticatedInStorage()) {
      throw redirect({ to: '/login', search: { redirect: '/orders' } })
    }
  },
  component: OrdersPage,
})

const paymentLabels: Record<string, string> = {
  credit: 'Cartão de crédito',
  pix: 'Pix',
  boleto: 'Boleto',
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

function OrdersPage() {
  const { orders } = useOrders()

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <h1>Nenhum pedido ainda</h1>
        <p>Quando você finalizar uma compra, ela vai aparecer aqui.</p>
        <Link to="/" className="btn-primary">
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="orders-page">
      <h1 className="page-title">Meus pedidos</h1>
      <p className="page-sub">
        {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}
      </p>

      <ul className="orders-list">
        {orders.map((order) => (
          <li className="order-card" key={order.id}>
            <div className="order-card-header">
              <div>
                <span className="order-id catalog-no">#{order.id.replace('ord-', '')}</span>
                <span className="order-date">{formatDate(order.createdAt)}</span>
              </div>
              <span className={`status-badge status-${order.status}`}>
                <span className="status-dot" aria-hidden="true" />
                {orderStatusLabels[order.status]}
              </span>
            </div>

            <ul className="order-card-items">
              {order.items.map((item) => (
                <li key={item.product.id} className="order-card-item">
                  <Link
                    to="/product/$productId"
                    params={{ productId: item.product.id }}
                    className="order-item-image plate"
                  >
                    <PlateImage src={item.product.image} alt={item.product.name} />
                  </Link>
                  <div className="order-item-info">
                    <Link
                      to="/product/$productId"
                      params={{ productId: item.product.id }}
                      className="order-item-name"
                    >
                      {item.product.name}
                    </Link>
                    <span className="order-item-qty">
                      Qtd {item.quantity} · {formatCurrency(item.priceAtPurchase)} cada
                    </span>
                  </div>
                  <span className="order-item-subtotal">
                    {formatCurrency(item.priceAtPurchase * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="order-card-footer">
              <div className="order-card-meta">
                <span>
                  <Icon name="pin" size={16} />
                  {order.shippingAddress.address}, {order.shippingAddress.city}
                </span>
                <span>
                  <Icon name="card" size={16} />
                  {paymentLabels[order.paymentMethod] ?? order.paymentMethod}
                </span>
              </div>
              <span className="order-total">{formatCurrency(order.total)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
