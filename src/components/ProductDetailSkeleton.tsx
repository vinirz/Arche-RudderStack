import { Link } from '@tanstack/react-router'
import { Icon } from './Icon'

/** Estrutura da página de produto enquanto os dados carregam. */
export function ProductDetailSkeleton() {
  return (
    <div className="product-detail" aria-busy="true">
      <span className="sr-only" role="status">
        Carregando produto
      </span>
      <Link to="/" className="breadcrumb">
        <Icon name="arrow-left" size={16} />
        Catálogo
      </Link>

      <div className="product-detail-grid" aria-hidden="true">
        <div className="product-detail-image plate">
          <div className="skeleton-fill" />
        </div>

        <div className="product-detail-info">
          <div className="skeleton-line sk-w-30" />
          <div className="skeleton-line sk-title" />
          <div className="skeleton-line sk-w-30" />
          <div className="skeleton-block sk-price" />
          <div className="skeleton-line" />
          <div className="skeleton-line sk-w-60" />
          <div className="skeleton-block sk-cta" />
          <div className="skeleton-specs">
            {Array.from({ length: 5 }).map((_, i) => (
              <div className="skeleton-line" key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
