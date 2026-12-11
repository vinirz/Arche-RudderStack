import { useState } from 'react'
import {
  clearCredentials,
  getActiveConfig,
  normalizeDataPlaneUrl,
  readStoredCredentials,
  saveCredentials,
  testCredentials,
  type TestResult,
} from '../../lib/tracking/config'
import { useConnectionStatus, type ConnectionStatus } from '../../lib/tracking/connection'
import { isTrackingEnabled } from '../../lib/tracking'
import { Icon } from '../Icon'

const statusLabels: Record<ConnectionStatus, string> = {
  checking: 'Verificando…',
  connected: 'Conectado',
  unconfigured: 'Não configurado',
  sdk_failed: 'SDK não carregou',
  unreachable: 'Data plane inacessível',
  not_ready: 'SDK não inicializou',
}

const sourceLabels = {
  local: 'Salvas neste navegador',
  none: 'Nenhuma configurada',
} as const

function describeTest(result: TestResult): string {
  if (result.ok) return 'Conexão confirmada: o data plane aceitou a write key.'
  if (result.reason === 'network') {
    return 'Não foi possível alcançar o data plane. Confira a URL e sua conexão.'
  }
  return `O data plane recusou a write key (HTTP ${result.status}).`
}

interface RudderstackAdminProps {
  /** Valores vindos da URL (link compartilhado ou aviso de conexão). */
  prefill?: { writeKey?: string; dataPlaneUrl?: string }
}

export function RudderstackAdmin({ prefill }: RudderstackAdminProps) {
  const status = useConnectionStatus()
  const active = getActiveConfig()
  const stored = readStoredCredentials()

  const [writeKey, setWriteKey] = useState(prefill?.writeKey ?? stored?.writeKey ?? active.writeKey)
  const [dataPlaneUrl, setDataPlaneUrl] = useState(
    prefill?.dataPlaneUrl ?? stored?.dataPlaneUrl ?? active.dataPlaneUrl,
  )
  const [testing, setTesting] = useState(false)
  const [test, setTest] = useState<TestResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  function validate(): boolean {
    setError(null)
    if (!writeKey.trim()) {
      setError('Informe a write key.')
      return false
    }
    try {
      const url = new URL(normalizeDataPlaneUrl(dataPlaneUrl))
      if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error()
    } catch {
      setError('Informe uma data plane URL válida, começando com https://.')
      return false
    }
    return true
  }

  async function handleTest() {
    if (!validate()) return
    setTesting(true)
    setTest(null)
    setTest(await testCredentials({ writeKey, dataPlaneUrl }))
    setTesting(false)
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    saveCredentials({ writeKey, dataPlaneUrl })
    // O SDK só inicializa uma vez por página: recarrega para aplicar.
    window.location.reload()
  }

  function handleClear() {
    clearCredentials()
    window.location.reload()
  }

  const connected = status === 'connected'

  return (
    <section aria-labelledby="admin-rudderstack" className="rudder-admin">
      <div className="admin-toolbar">
        <h2 id="admin-rudderstack">RudderStack</h2>
      </div>

      <dl className="rudder-status">
        <div>
          <dt>Conexão</dt>
          <dd className={connected ? 'in-stock' : status === 'checking' ? '' : 'out-of-stock'}>
            <span className="stock-dot" aria-hidden="true" />
            {statusLabels[status]}
          </dd>
        </div>
        <div>
          <dt>Origem das credenciais</dt>
          <dd>{sourceLabels[active.source]}</dd>
        </div>
        <div>
          <dt>Envio de eventos</dt>
          <dd>
            {isTrackingEnabled() ? 'Ativo' : 'Desativado (sem credenciais)'}
          </dd>
        </div>
      </dl>

      <form className="admin-form" onSubmit={handleSave}>
        {(prefill?.writeKey || prefill?.dataPlaneUrl) && (
          <p className="rudder-prefill" role="status">
            <Icon name="check" size={16} />
            Campos preenchidos pelo link. Revise e salve para aplicar.
          </p>
        )}

        <p className="rudder-help">
          Use a write key e a data plane URL da sua fonte JavaScript no RudderStack. Elas ficam
          salvas só neste navegador e não vão para o código. Ao salvar, a página recarrega.
        </p>

        <div className="form-grid">
          <label className="form-field span-2">
            <span>Write key</span>
            <input
              value={writeKey}
              onChange={(e) => setWriteKey(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              required
            />
          </label>
          <label className="form-field span-2">
            <span>Data plane URL</span>
            <input
              type="url"
              value={dataPlaneUrl}
              onChange={(e) => setDataPlaneUrl(e.target.value)}
              placeholder="https://seu-dataplane.rudderstack.com"
              autoComplete="off"
              spellCheck={false}
              required
            />
          </label>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {test && (
          <p className={`rudder-test ${test.ok ? 'in-stock' : 'out-of-stock'}`} role="status">
            <Icon name={test.ok ? 'check' : 'x'} size={16} />
            {describeTest(test)}
          </p>
        )}

        <div className="admin-form-actions rudder-actions">
          <button type="submit" className="btn-primary">
            Salvar e recarregar
          </button>
          <button type="button" className="btn-ghost" onClick={handleTest} disabled={testing}>
            {testing ? 'Testando…' : 'Testar conexão'}
          </button>
          {stored && (
            <button type="button" className="text-link" onClick={handleClear}>
              Remover credenciais salvas
            </button>
          )}
        </div>
        <p className="rudder-help">
          O teste envia um evento <code>rudderstack_connection_test</code> para a sua fonte.
        </p>
      </form>
    </section>
  )
}
