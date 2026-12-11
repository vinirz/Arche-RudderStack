import type { Product } from './product'

export type OrderStatus =
  | 'processing'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface OrderItem {
  product: Product
  quantity: number
  priceAtPurchase: number
}

export type PaymentMethod = 'credit' | 'pix' | 'boleto'

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  createdAt: string
  shippingAddress: {
    address: string
    city: string
    zipCode: string
  }
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  processing: 'Processando',
  confirmed: 'Confirmado',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
}
