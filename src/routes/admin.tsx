import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { resetCatalogAndUsers } from '../api/admin'
import { AboutAdmin } from '../components/admin/AboutAdmin'
import { EventsAdmin } from '../components/admin/EventsAdmin'
import { OrdersAdmin } from '../components/admin/OrdersAdmin'
import { RudderstackAdmin } from '../components/admin/RudderstackAdmin'
import { ProductsAdmin } from '../components/admin/ProductsAdmin'
import { UsersAdmin } from '../components/admin/UsersAdmin'
import { useAdminData } from '../components/admin/useAdminData'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import type { PublicUser } from '../types/user'
import { isAdmin } from '../types/user'

const AUTH_STORAGE_KEY = 'electro-store:auth-user'

function readStoredUser(): PublicUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PublicUser) : null
  } catch {
    return null
  }
}

type AdminTab = 'products' | 'users' | 'orders' | 'rudderstack' | 'events' | 'about'

interface AdminSearch {
  tab: AdminTab
  /** Pré-preenche o formulário da aba RudderStack (não salva nada). */
  writeKey?: string
  dataPlaneUrl?: string
}

function asText(value: unknown): string | undefined {
  // O parser de search do roteador converte "123" em número; devolve texto.
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number') return String(value)
  return undefined
}

export const Route = createFileRoute('/admin')({
  validateSearch: (search: Record<string, unknown>): AdminSearch => ({
    tab:
      search.tab === 'users' ||
      search.tab === 'orders' ||
      search.tab === 'events' ||
      search.tab === 'rudderstack' ||
      search.tab === 'about'
        ? search.tab
        : 'products',
    writeKey: asText(search.writeKey),
    dataPlaneUrl: asText(search.dataPlaneUrl),
  }),
  beforeLoad: ({ location }) => {
    const user = readStoredUser()
    if (!user) throw redirect({ to: '/login', search: { redirect: location.href } })
    if (!isAdmin(user)) throw redirect({ to: '/' })
  },
  component: AdminPage,
})

const tabs: { id: AdminTab; label: string }[] = [
  { id: 'products', label: 'Produtos' },
  { id: 'users', label: 'Usuários' },
  { id: 'orders', label: 'Pedidos' },
  { id: 'rudderstack', label: 'RudderStack' },
  { id: 'events', label: 'Eventos' },
  { id: 'about', label: 'Sobre' },
]

function AdminPage() {
  const { tab, writeKey, dataPlaneUrl } = Route.useSearch()
  const { user } = useAuth()
  const { clearAllOrders } = useOrders()
  const { refresh } = useAdminData()
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)

  function handleReset() {
    resetCatalogAndUsers()
    clearAllOrders()
    setConfirmReset(false)
    refresh()
    navigate({ to: '/admin', search: { tab: 'products' } })
  }

  return (
    <div className="admin-page">
      <h1 className="page-title">Administração</h1>
      <p className="page-sub">
        Conectado como {user?.name}. As alterações valem para este navegador (localStorage).
      </p>

      <nav className="admin-tabs" aria-label="Seções da administração">
        {tabs.map((t) => (
          <Link
            key={t.id}
            to="/admin"
            search={{ tab: t.id }}
            className="admin-tab"
            aria-current={tab === t.id ? 'page' : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {/* key força o remount ao trocar de aba, descartando formulários abertos */}
      <div key={tab} className="admin-panel">
        {tab === 'products' && <ProductsAdmin />}
        {tab === 'users' && <UsersAdmin />}
        {tab === 'orders' && <OrdersAdmin />}
        {tab === 'events' && <EventsAdmin />}
        {tab === 'about' && <AboutAdmin />}
        {tab === 'rudderstack' && (
          <RudderstackAdmin prefill={{ writeKey, dataPlaneUrl }} />
        )}
      </div>

      <div className="admin-reset">
        {confirmReset ? (
          <>
            <span>Apaga produtos, usuários e pedidos editados neste navegador.</span>
            <button type="button" className="text-link danger" onClick={handleReset}>
              Confirmar restauração
            </button>
            <button type="button" className="text-link" onClick={() => setConfirmReset(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button
            type="button"
            className="text-link danger"
            onClick={() => setConfirmReset(true)}
          >
            Restaurar dados de demonstração
          </button>
        )}
      </div>
    </div>
  )
}
