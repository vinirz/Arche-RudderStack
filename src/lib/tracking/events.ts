import type { Category, Product } from '../../types/product'
import type { Order, PaymentMethod } from '../../types/order'

/**
 * Representação simplificada de um produto para os payloads de tracking.
 * Evita enviar campos pesados/irrelevantes (specs, description) para o
 * data plane do RudderStack.
 */
export interface TrackingProduct {
  product_id: string
  name: string
  brand: string
  category: Category
  price: number
  quantity?: number
}

export function toTrackingProduct(
  product: Product,
  quantity?: number,
): TrackingProduct {
  return {
    product_id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    ...(quantity !== undefined ? { quantity } : {}),
  }
}

/**
 * Catálogo central de eventos rastreados na interface. Mantenha os nomes em
 * snake_case e alinhados ao vocabulário de e-commerce (próximo ao spec
 * "Segment Ecommerce" que o RudderStack também adota) para facilitar
 * integrações com destinos downstream (GA4, Meta Ads, warehouses, etc.).
 *
 * Cada entrada do mapa abaixo é `nome do evento -> shape do payload`, o que
 * garante que `track()` só aceite eventos conhecidos com os campos certos.
 */
export interface TrackingEvents {
  // Navegação / catálogo
  product_list_viewed: {
    category: Category | 'all'
    search_term?: string
    products: TrackingProduct[]
  }
  product_viewed: TrackingProduct
  product_clicked: TrackingProduct & { list_position?: number }

  // Carrinho
  product_added: TrackingProduct
  product_removed: TrackingProduct
  cart_viewed: { products: TrackingProduct[]; cart_total: number }

  // Checkout / pedido
  checkout_started: { products: TrackingProduct[]; cart_total: number }
  order_completed: {
    order_id: string
    total: number
    payment_method: PaymentMethod
    products: TrackingProduct[]
  }

  // Autenticação
  user_logged_in: { method: 'password' }
  login_failed: { reason: string }
  user_logged_out: Record<string, never>

  // Busca e filtros
  products_searched: { search_term: string; result_count: number }
  category_filtered: { category: Category | 'all' }
}

export type TrackingEventName = keyof TrackingEvents

export function toTrackingOrder(order: Order) {
  return {
    order_id: order.id,
    total: order.total,
    payment_method: order.paymentMethod,
    products: order.items.map((item) =>
      toTrackingProduct(item.product, item.quantity),
    ),
  } satisfies TrackingEvents['order_completed']
}
