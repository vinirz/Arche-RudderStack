import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useOrders } from '../context/OrdersContext'
import { toTrackingOrder, track } from '../lib/tracking'
import { formatCurrency } from '../utils/currency'
import type { PaymentMethod } from '../types/order'
import { initials } from '../utils/initials'

const AUTH_STORAGE_KEY = 'electro-store:auth-user'

function isAuthenticatedInStorage(): boolean {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export const Route = createFileRoute('/checkout')({
  beforeLoad: () => {
    if (!isAuthenticatedInStorage()) {
      throw redirect({ to: '/login', search: { redirect: '/checkout' } })
    }
  },
  component: CheckoutPage,
})

function CheckoutPage() {
  const { user } = useAuth()
  const { items, totalPrice, clearCart } = useCart()
  const { placeOrder } = useOrders()

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit')
  const [address, setAddress] = useState('Rua das Flores, 123')
  const [city, setCity] = useState('São Paulo')
  const [zipCode, setZipCode] = useState('01310-100')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="empty-state">
        <h1>Sua sacola está vazia</h1>
        <p>Adicione produtos à sacola antes de finalizar a compra.</p>
        <Link to="/" className="btn-primary">
          Ver catálogo
        </Link>
      </div>
    )
  }

  if (orderPlaced) {
    return (
      <div className="empty-state confirmation">
        <span className="confirmation-mark" aria-hidden="true">
          <Icon name="check" size={28} />
        </span>
        <h1>Pedido confirmado</h1>
        <p>
          Obrigado, {user?.name.split(' ')[0]}. Seu pedido{' '}
          {placedOrderId && <strong className="catalog-no">#{placedOrderId.replace('ord-', '')}</strong>}{' '}
          foi recebido e já está sendo preparado para envio.
        </p>
        <div className="empty-actions">
          <Link to="/orders" className="btn-primary">
            Ver meus pedidos
          </Link>
          <Link to="/" className="text-link">
            Voltar ao catálogo
          </Link>
        </div>
      </div>
    )
  }

  function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault()
    setIsPlacingOrder(true)
    setTimeout(() => {
      const order = placeOrder({
        items,
        total: totalPrice,
        paymentMethod,
        shippingAddress: { address, city, zipCode },
      })
      track('order_completed', toTrackingOrder(order))
      setPlacedOrderId(order.id)
      setIsPlacingOrder(false)
      setOrderPlaced(true)
      clearCart()
    }, 1200)
  }

  const payments: { id: PaymentMethod; label: string; icon: IconName }[] = [
    { id: 'credit', label: 'Cartão de crédito', icon: 'card' },
    { id: 'pix', label: 'Pix', icon: 'pix' },
    { id: 'boleto', label: 'Boleto', icon: 'receipt' },
  ]

  return (
    <div className="checkout-page">
      <Link to="/cart" className="breadcrumb">
        <Icon name="arrow-left" size={16} />
        Sacola
      </Link>

      <h1 className="page-title">Finalizar compra</h1>

      <p className="checkout-user">
        <span className="user-avatar" aria-hidden="true">
          {initials(user?.name)}
        </span>
        <span>
          <strong>{user?.name}</strong>
          <span className="user-email">{user?.email}</span>
        </span>
      </p>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-forms">
          <section className="checkout-section">
            <h2>Entrega</h2>
            <div className="form-grid">
              <label className="form-field span-2">
                <span>Endereço</span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  autoComplete="street-address"
                  required
                />
              </label>
              <label className="form-field">
                <span>Cidade</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  autoComplete="address-level2"
                  required
                />
              </label>
              <label className="form-field">
                <span>CEP</span>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  autoComplete="postal-code"
                  required
                />
              </label>
            </div>
          </section>

          <section className="checkout-section">
            <h2>Pagamento</h2>
            <div className="payment-options" role="group" aria-label="Forma de pagamento">
              {payments.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="payment-option"
                  aria-pressed={paymentMethod === p.id}
                  onClick={() => setPaymentMethod(p.id)}
                >
                  <Icon name={p.icon} size={20} />
                  {p.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'credit' && (
              <div className="form-grid">
                <label className="form-field span-2">
                  <span>Número do cartão</span>
                  <input type="text" placeholder="0000 0000 0000 0000" autoComplete="cc-number" required />
                </label>
                <label className="form-field">
                  <span>Validade</span>
                  <input type="text" placeholder="MM/AA" autoComplete="cc-exp" required />
                </label>
                <label className="form-field">
                  <span>CVV</span>
                  <input type="text" placeholder="123" autoComplete="cc-csc" required />
                </label>
              </div>
            )}

            {paymentMethod === 'pix' && (
              <p className="payment-hint">
                Após confirmar, você receberá o QR Code para pagamento instantâneo.
              </p>
            )}

            {paymentMethod === 'boleto' && (
              <p className="payment-hint">
                O boleto será gerado após a confirmação, com vencimento em 3 dias úteis.
              </p>
            )}
          </section>
        </div>

        <aside className="summary">
          <h2>Resumo</h2>
          <ul className="summary-items">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="summary-item">
                <span>
                  {product.name} <span className="qty-tag">×{quantity}</span>
                </span>
                <span>{formatCurrency(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(totalPrice)}</span>
          </div>
          <div className="summary-row">
            <span>Frete</span>
            <span>Grátis</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatCurrency(totalPrice)}</span>
          </div>
          <button type="submit" className="btn-primary btn-block" disabled={isPlacingOrder}>
            {isPlacingOrder ? 'Processando…' : 'Confirmar pedido'}
          </button>
        </aside>
      </form>
    </div>
  )
}
