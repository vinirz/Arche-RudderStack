import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Order, OrderStatus, PaymentMethod } from '../types/order'
import type { CartItem } from './CartContext'
import { useAuth } from './AuthContext'

interface PlaceOrderInput {
  items: CartItem[]
  total: number
  paymentMethod: PaymentMethod
  shippingAddress: Order['shippingAddress']
}

interface OrdersContextValue {
  orders: Order[]
  placeOrder: (input: PlaceOrderInput) => Order
  /** Todos os pedidos de todos os usuários. Uso restrito à área administrativa. */
  allOrders: Order[]
  setOrderStatus: (orderId: string, status: OrderStatus) => void
  deleteOrder: (orderId: string) => void
  clearAllOrders: () => void
}

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined)

const STORAGE_KEY = 'electro-store:orders'

function readStoredOrders(): Order[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Order[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function persistOrders(orders: Order[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch {
    // localStorage indisponível — ignora silenciosamente
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [allOrders, setAllOrders] = useState<Order[]>(() => readStoredOrders())

  useEffect(() => {
    persistOrders(allOrders)
  }, [allOrders])

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      if (!user) {
        throw new Error('É necessário estar autenticado para criar um pedido.')
      }

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        userId: user.id,
        items: input.items.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          priceAtPurchase: item.product.price,
        })),
        total: input.total,
        status: 'confirmed' satisfies OrderStatus,
        paymentMethod: input.paymentMethod,
        createdAt: new Date().toISOString(),
        shippingAddress: input.shippingAddress,
      }

      setAllOrders((prev) => [newOrder, ...prev])
      return newOrder
    },
    [user],
  )

  const orders = useMemo(() => {
    if (!user) return []
    return allOrders
      .filter((order) => order.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [allOrders, user])

  const setOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setAllOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
  }, [])

  const deleteOrder = useCallback((orderId: string) => {
    setAllOrders((prev) => prev.filter((o) => o.id !== orderId))
  }, [])

  const clearAllOrders = useCallback(() => setAllOrders([]), [])

  const sortedAll = useMemo(
    () =>
      [...allOrders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [allOrders],
  )

  const value = useMemo(
    () => ({
      orders,
      placeOrder,
      allOrders: sortedAll,
      setOrderStatus,
      deleteOrder,
      clearAllOrders,
    }),
    [orders, placeOrder, sortedAll, setOrderStatus, deleteOrder, clearAllOrders],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders deve ser usado dentro de um OrdersProvider')
  return ctx
}
