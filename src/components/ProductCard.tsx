import { Link } from '@tanstack/react-router'
import { useCart } from '../context/CartContext'
import { toTrackingProduct, track } from '../lib/tracking'
import type { Product } from '../types/product'
import { formatCurrency } from '../utils/currency'
import { PlateImage } from './PlateImage'
import { Icon } from './Icon'

interface ProductCardProps {
  product: Product
  index?: number
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart()
  const discount = product.originalPrice
    ? Math.round(100 - (product.price / product.originalPrice) * 100)
    : null

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    track('product_added', toTrackingProduct(product, 1))
  }

  function handleCardClick() {
    track('product_clicked', toTrackingProduct(product))
  }

  return (
    <Link
      to="/product/$productId"
      params={{ productId: product.id }}
      className="product-card"
      style={{ ['--i' as string]: Math.min(index, 11) }}
      onClick={handleCardClick}
    >
      <div className="plate">
        <PlateImage src={product.image} alt={product.name} />
        {!product.inStock && <span className="plate-flag">Indisponível</span>}
        <button
          type="button"
          className="plate-add"
          onClick={handleAddToCart}
          disabled={!product.inStock}
          aria-label={`Adicionar ${product.name} à sacola`}
        >
          <Icon name="plus" size={18} />
          <span>Adicionar</span>
        </button>
      </div>

      <div className="label">
        <div className="label-top">
          <span className="product-brand">{product.brand}</span>
          <span className="catalog-no">{product.id}</span>
        </div>
        <h3 className="product-card-name">{product.name}</h3>
        <p className="spec-line">{Object.values(product.specs).slice(0, 2).join(' · ')}</p>

        <div className="label-bottom">
          <div className="price-block">
            <span className="price-current">{formatCurrency(product.price)}</span>
            {product.originalPrice && (
              <span className="price-original">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
          <div className="label-marks">
            {product.isNew && <span className="mark">Novo</span>}
            {discount && <span className="mark mark-sale">−{discount}%</span>}
          </div>
        </div>
      </div>
    </Link>
  )
}
