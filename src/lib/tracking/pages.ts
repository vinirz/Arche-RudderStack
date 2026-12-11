/**
 * Nome enviado no `page` para cada tela. O nome é fixo por tela; o caminho
 * real (ex.: /product/sm-001) vai na propriedade `path`. Assim, todas as
 * visitas a produtos agregam sob o mesmo nome.
 */
export const pageNames = [
  { routeId: '/', name: 'catalog', screen: 'Catálogo', path: '/' },
  { routeId: '/product/$productId', name: 'product', screen: 'Produto', path: '/product/:id' },
  { routeId: '/cart', name: 'cart', screen: 'Sacola', path: '/cart' },
  { routeId: '/checkout', name: 'checkout', screen: 'Checkout', path: '/checkout' },
  { routeId: '/login', name: 'login', screen: 'Login', path: '/login' },
  { routeId: '/orders', name: 'orders', screen: 'Meus pedidos', path: '/orders' },
] as const

export function pageNameFor(routeId: string | undefined, pathname: string): string {
  return pageNames.find((p) => p.routeId === routeId)?.name ?? pathname
}
