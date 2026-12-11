import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ProductDetailSkeleton } from '../components/ProductDetailSkeleton'
import { PlateImage } from '../components/PlateImage'
import { Icon } from '../components/Icon'
import { useCart } from '../context/CartContext'
import { useProduct } from '../hooks/useProducts'
import { toTrackingProduct, track } from '../lib/tracking'
import { formatCurrency } from '../utils/currency'

export const Route = createFileRoute('/product/$productId')({
  component: ProductDetailPage,
})

function ProductDetailPage() {
  const { productId } = Route.useParams()
  const { data: product, isLoading, isError } = useProduct(productId)
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    if (product) {
      track('product_viewed', toTrackingProduct(product))
    }
  }, [product])

  if (isLoading) {
    return <ProductDetailSkeleton />
  }

  if (isError || !product) {
    return (
      <div className="state-message error">
        <p>Produto não encontrado.</p>
        <Link to="/" className="text-link">
          Voltar ao catálogo
        </Link>
      </div>
    )
  }

  const discount = product.originalPrice
    ? Math.round(100 - (product.price / product.originalPrice) * 100)
    : null

  function handleAddToCart(currentProduct: typeof product) {
    if (!currentProduct) return
    addItem(currentProduct, quantity)
    track('product_added', toTrackingProduct(currentProduct, quantity))
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1800)
  }

  return (
    <div className="product-detail">
      <Link to="/" className="breadcrumb">
        <Icon name="arrow-left" size={16} />
        Catálogo
      </Link>

      <div className="product-detail-grid">
        <div className="product-detail-image plate">
          <PlateImage src={product.image} alt={product.name} loading="eager" />
        </div>

        <div className="product-detail-info">
          <div className="label-top">
            <span className="product-brand">{product.brand}</span>
            <span className="catalog-no">{product.id}</span>
          </div>
          <h1>{product.name}</h1>

          <p className="product-rating">
            <span className="rating-value">{product.rating.toFixed(1)}</span>
            <span className="rating-scale">/ 5</span>
            <span className="review-count">{product.reviewCount} avaliações</span>
          </p>

          <div className="price-block price-block-lg">
            <span className="price-current">{formatCurrency(product.price)}</span>
            {product.originalPrice && (
              <span className="price-original">{formatCurrency(product.originalPrice)}</span>
            )}
            {discount && <span className="mark mark-sale">−{discount}%</span>}
            {product.isNew && <span className="mark">Novo</span>}
          </div>

          <p className="product-description">{product.description}</p>

          <p className={`stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
            <span className="stock-dot" aria-hidden="true" />
            {product.inStock ? 'Em estoque' : 'Indisponível no momento'}
          </p>

          {product.inStock && (
            <div className="add-to-cart-row">
              <div className="quantity-selector">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                >
                  <Icon name="minus" size={16} />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleAddToCart(product)}
              >
                {justAdded ? (
                  <>
                    <Icon name="check" size={18} /> Adicionado à sacola
                  </>
                ) : (
                  'Adicionar à sacola'
                )}
              </button>
            </div>
          )}

          <div className="specs-table">
            <h2>Ficha técnica</h2>
            <dl>
              {Object.entries(product.specs).map(([key, value]) => (
                <div className="specs-row" key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
