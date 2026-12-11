import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { OrdersProvider } from './context/OrdersContext'
import './index.css'
import { initTracking, trackPage } from './lib/tracking'
import { pageNameFor } from './lib/tracking/pages'
import { routeTree } from './routeTree.gen'

initTracking()

const router = createRouter({ routeTree })

router.subscribe('onResolved', ({ toLocation }) => {
  // A área administrativa não é comportamento de cliente: fica fora do funil.
  if (toLocation.pathname.startsWith('/admin')) return
  const routeId = router.state.matches.at(-1)?.routeId
  trackPage(pageNameFor(routeId, toLocation.pathname), {
    path: toLocation.pathname,
    search: toLocation.search,
  })
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <OrdersProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </OrdersProvider>
    </AuthProvider>
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>
)
