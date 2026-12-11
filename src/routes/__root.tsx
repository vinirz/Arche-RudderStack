import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { Header } from '../components/Header'
import { LogoMark } from '../components/LogoMark'
import { RudderStatusBanner } from '../components/RudderStatusBanner'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <div className="app-shell">
      <a href="#conteudo" className="skip-link">
        Ir para o conteúdo
      </a>
      <Header />
      <RudderStatusBanner />
      <main className="app-main" id="conteudo">
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <Link to="/" className="wordmark wordmark-footer">
            <LogoMark size={18} />
            Arché
          </Link>
          <p>Tecnologia de referência. Loja fictícia para fins de demonstração.</p>
          <p className="footer-year">© 2026</p>
        </div>
      </footer>
      <TanStackRouterDevtools position="bottom-right" />
    </div>
  )
}
