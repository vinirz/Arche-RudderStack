import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useConnectionStatus, type ConnectionStatus } from '../lib/tracking/connection'
import { isAdmin } from '../types/user'
import { Icon } from './Icon'

const DISMISS_KEY = 'electro-store:rudder-banner-dismissed'

const messages: Partial<Record<ConnectionStatus, { title: string; body: string }>> = {
  unconfigured: {
    title: 'Sem conexão com o RudderStack',
    body: 'Nenhuma write key ou data plane URL foi definida. Configure as credenciais para enviar eventos.',
  },
  sdk_failed: {
    title: 'Sem conexão com o RudderStack',
    body: 'O SDK não pôde ser carregado. Verifique sua internet ou bloqueadores de rastreamento e configure as credenciais.',
  },
  unreachable: {
    title: 'Sem conexão com o RudderStack',
    body: 'O data plane não respondeu. Confira a data plane URL e sua conexão.',
  },
  not_ready: {
    title: 'Sem conexão com o RudderStack',
    body: 'O data plane responde, mas o SDK não inicializou. Confira se a write key está correta.',
  },
}

/**
 * Repassa para a tela de configuração as credenciais presentes na URL atual
 * (ex.: link compartilhado `/?writeKey=...&dataPlaneUrl=...`). Lê a query crua
 * para não perder zeros à esquerda nem converter texto em número.
 */
function credentialsFromUrl(): { writeKey?: string; dataPlaneUrl?: string } {
  const params = new URLSearchParams(window.location.search)
  const writeKey = params.get('writeKey') || undefined
  const dataPlaneUrl = params.get('dataPlaneUrl') || undefined
  return { ...(writeKey ? { writeKey } : {}), ...(dataPlaneUrl ? { dataPlaneUrl } : {}) }
}

function wasDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

export function RudderStatusBanner() {
  const status = useConnectionStatus()
  const { user } = useAuth()
  const [dismissed, setDismissed] = useState(wasDismissed)

  const message = messages[status]
  if (!message || dismissed) return null

  function dismiss() {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // sem sessionStorage: o aviso some só até recarregar
    }
    setDismissed(true)
  }

  return (
    <div className="rudder-banner" role="alert">
      <div className="rudder-banner-inner">
        <span className="rudder-banner-dot" aria-hidden="true" />
        <p className="rudder-banner-text">
          <strong>{message.title}.</strong> {message.body}
        </p>
        <div className="rudder-banner-actions">
          <Link
            to="/admin"
            search={{ tab: 'rudderstack', ...credentialsFromUrl() }}
            className="rudder-banner-link"
          >
            {isAdmin(user) ? 'Configurar' : 'Entrar para configurar'}
            <Icon name="arrow-right" size={16} />
          </Link>
          <button
            type="button"
            className="rudder-banner-close"
            onClick={dismiss}
            aria-label="Dispensar aviso"
          >
            <Icon name="x" size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
