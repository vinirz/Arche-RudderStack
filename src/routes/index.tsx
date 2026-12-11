import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { CategoryFilter } from '../components/CategoryFilter'
import { ProductGrid } from '../components/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import { toTrackingProduct, track } from '../lib/tracking'
import type { Category } from '../types/product'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')

  const filters = useMemo(() => ({ category, search }), [category, search])
  const { data: products, isLoading, isError } = useProducts(filters)

  useEffect(() => {
    if (!products) return
    track('product_list_viewed', {
      category,
      ...(search ? { search_term: search } : {}),
      products: products.map((p) => toTrackingProduct(p)),
    })
    if (search) {
      track('products_searched', { search_term: search, result_count: products.length })
    }
  }, [products, category, search])

  function handleCategorySelect(nextCategory: Category | 'all') {
    setCategory(nextCategory)
    track('category_filtered', { category: nextCategory })
  }

  return (
    <div className="home-page">
      <section className="hero">
        <h1 className="hero-title">
          Tecnologia,
          <br />
          <em>especificada</em>
          <br />
          até o último detalhe.
        </h1>
        <div className="hero-side">
          <p className="hero-lede">
            Smartphones, notebooks, áudio, TVs, games e wearables. Cada produto com a
            ficha técnica completa, lado a lado.
          </p>
          <label className="hero-search">
            <Icon name="search" size={18} />
            <span className="sr-only">Buscar produtos</span>
            <input
              type="search"
              placeholder="Buscar por produto ou marca"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="catalog-section" aria-labelledby="catalogo">
        <div className="catalog-bar">
          <h2 id="catalogo" className="catalog-title">
            Catálogo
          </h2>
          <CategoryFilter selected={category} onSelect={handleCategorySelect} />
          {!isLoading && !isError && products && (
            <p className="results-count" aria-live="polite">
              {products.length} {products.length === 1 ? 'produto' : 'produtos'}
            </p>
          )}
        </div>

        {isError && (
          <p className="state-message error" role="alert">
            Não foi possível carregar os produtos. Tente novamente.
          </p>
        )}
        {isLoading && <ProductGrid.Skeleton />}
        {!isLoading && !isError && products && <ProductGrid products={products} />}
      </section>
    </div>
  )
}
