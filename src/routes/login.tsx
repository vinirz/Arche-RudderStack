import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Icon } from '../components/Icon'
import { useAuth } from '../context/AuthContext'

interface LoginSearch {
  redirect?: string
}

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: LoginPage,
})

function LoginPage() {
  const { login, isLoggingIn, error } = useAuth()
  const navigate = useNavigate()
  const router = useRouter()
  const { redirect } = Route.useSearch()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!email || !password) {
      setFormError('Informe e-mail e senha.')
      return
    }

    try {
      await login(email, password)
      if (redirect?.startsWith('/') && !redirect.startsWith('//') && redirect.includes('?')) {
        // destino com query string (ex.: /admin?tab=rudderstack)
        router.history.push(redirect)
      } else {
        navigate({ to: redirect ?? '/' })
      }
    } catch {
      // erro já é exposto via `error` do AuthContext (e já rastreado como login_failed)
    }
  }

  function fillDemoCredentials() {
    setEmail('ana@exemplo.com')
    setPassword('123456')
  }

  return (
    <div className="auth-page">
      <div className="auth-intro">
        <Link to="/" className="breadcrumb">
          <Icon name="arrow-left" size={16} />
          Catálogo
        </Link>
        <h1>
          Entre para <em>finalizar</em> sua compra.
        </h1>
        <p>Acompanhe também seus pedidos em um só lugar.</p>
      </div>

      <div className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            <span>Senha</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          {(formError || error) && (
            <p className="form-error" role="alert">
              {formError ?? error}
            </p>
          )}

          <button type="submit" className="btn-primary btn-block" disabled={isLoggingIn}>
            {isLoggingIn ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <div className="auth-demo-hint">
          <p>
            Ambiente de demonstração. Use um dos e-mails abaixo com a senha{' '}
            <code>123456</code>.
          </p>
          <ul>
            <li>ana@exemplo.com</li>
            <li>bruno@exemplo.com</li>
            <li>carla@exemplo.com</li>
            <li>clayton@exemplo.com</li>
            <li>jorge@exemplo.com</li>
          </ul>
          <p>
            Administrador: <code>admin@arche.com</code> com a senha <code>admin123</code>.
          </p>
          <button type="button" className="text-link" onClick={fillDemoCredentials}>
            Preencher com usuário de teste
          </button>
        </div>
      </div>
    </div>
  )
}
