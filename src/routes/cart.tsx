import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { PlateImage } from '../components/PlateImage'
import { Icon } from '../components/Icon'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { toTrackingProduct, track } from '../lib/tracking'
import type { Product } from '../types/product'
import { formatCurrency } from '../utils/currency'

export const Route = createFileRoute('/cart')({
  component: CartPage,
})

function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (items.length > 0) {
      track('cart_viewed', {
        products: items.map(({ product, quantity }) => toTrackingProduct(product, quantity)),
        cart_total: totalPrice,
      })
    }
    // Registra apenas a visualização inicial do carrinho nesta navegação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Toda mudança de quantidade vira um evento com a diferença (delta). */
  function changeQuantity(product: Product, current: number, requested: number) {
    const next = Math.max(0, requested)
    if (next === current) return
    updateQuantity(product.id, next)
    if (next > current) {
      track('product_added', toTrackingProduct(product, next - current))
    } else {
      track('product_removed', toTrackingProduct(product, current - next))
    }
  }

  function handleClear() {
    items.forEach(({ product, quantity }) => {
      track('product_removed', toTrackingProduct(product, quantity))
    })
    clearCart()
  }

  function handleCheckout() {
    if (isAuthenticated) {
      track('checkout_started', {
        products: items.map(({ product, quantity }) => toTrackingProduct(product, quantity)),
        cart_total: totalPrice,
      })
      navigate({ to: '/checkout' })
    } else {
      navigate({ to: '/login', search: { redirect: '/checkout' } })
    }
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h1>Sua sacola está vazia</h1>
        <p>Explore o catálogo e escolha o primeiro produto.</p>
        <Link to="/" className="btn-primary">
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <h1 className="page-title">Sacola</h1>

      <div className="cart-layout">
        <ul className="cart-items">
          {items.map(({ product, quantity }) => (
            <li className="cart-item" key={product.id}>
              <Link
                to="/product/$productId"
                params={{ productId: product.id }}
                className="cart-item-image plate"
              >
                <PlateImage src={product.image} alt={product.name} />
              </Link>

              <div className="cart-item-info">
                <span className="product-brand">{product.brand}</span>
                <Link
                  to="/product/$productId"
                  params={{ productId: product.id }}
                  className="cart-item-name"
                >
                  {product.name}
                </Link>
                <span className="catalog-no">{product.id}</span>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    removeItem(product.id)
                    track('product_removed', toTrackingProduct(product, quantity))
                  }}
                >
                  Remover
                </button>
              </div>

              <div className="quantity-selector">
                <button
                  type="button"
                  onClick={() => changeQuantity(product, quantity, quantity - 1)}
                  aria-label="Diminuir quantidade"
                >
                  <Icon name="minus" size={16} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => changeQuantity(product, quantity, quantity + 1)}
                  aria-label="Aumentar quantidade"
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>

              <div className="cart-item-price">{formatCurrency(product.price * quantity)}</div>
            </li>
          ))}
        </ul>

        <aside className="summary">
          <h2>Resumo</h2>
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
          <button type="button" className="btn-primary btn-block" onClick={handleCheckout}>
            Finalizar compra
          </button>
          {!isAuthenticated && (
            <p className="summary-hint">
              <Icon name="lock" size={14} /> Você entra na sua conta antes de finalizar.
            </p>
          )}
          <button type="button" className="text-link" onClick={handleClear}>
            Esvaziar sacola
          </button>
        </aside>
      </div>
    </div>
  )
}
