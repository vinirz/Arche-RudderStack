import { useSyncExternalStore } from 'react'
import { getActiveConfig } from './config'

/**
 * Estado da conexão com o RudderStack, verificado a cada carga da página:
 * - unconfigured: sem write key / data plane URL
 * - sdk_failed:   o script do SDK não carregou (CDN bloqueado ou sem internet)
 * - unreachable:  o data plane não respondeu
 * - not_ready:    data plane responde, mas o SDK não inicializou (write key inválida)
 * - connected:    SDK pronto e data plane acessível
 */
export type ConnectionStatus =
  | 'checking'
  | 'connected'
  | 'unconfigured'
  | 'sdk_failed'
  | 'unreachable'
  | 'not_ready'

const READY_TIMEOUT_MS = 10_000
const HEALTH_TIMEOUT_MS = 6_000

let status: ConnectionStatus = 'checking'
const listeners = new Set<() => void>()

function setStatus(next: ConnectionStatus) {
  if (status === next) return
  status = next
  listeners.forEach((l) => l())
}

export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => status,
    () => status,
  )
}

async function dataPlaneResponds(dataPlaneUrl: string): Promise<boolean> {
  try {
    // no-cors: qualquer resposta HTTP resolve (opaca); só falha de rede rejeita.
    await fetch(`${dataPlaneUrl}/health`, {
      mode: 'no-cors',
      cache: 'no-store',
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    })
    return true
  } catch {
    return false
  }
}

let started = false

export function startConnectionCheck(): void {
  if (started) return
  started = true

  const config = getActiveConfig()
  if (!config.writeKey || !config.dataPlaneUrl) {
    setStatus('unconfigured')
    return
  }

  let sdkReady = false
  let sdkFailed = Boolean(window.__rudderSdkFailed)
  let healthy: boolean | null = null

  function evaluate(final: boolean) {
    if (sdkFailed) return setStatus('sdk_failed')
    if (healthy === false) return setStatus('unreachable')
    if (sdkReady && healthy) return setStatus('connected')
    if (final) setStatus(healthy ? 'not_ready' : 'unreachable')
  }

  window.addEventListener('rudder-sdk-failed', () => {
    sdkFailed = true
    evaluate(false)
  })

  window.rudderanalytics?.ready(() => {
    sdkReady = true
    evaluate(false)
  })

  void dataPlaneResponds(config.dataPlaneUrl.replace(/\/+$/, '')).then((ok) => {
    healthy = ok
    evaluate(false)
  })

  window.setTimeout(() => evaluate(true), READY_TIMEOUT_MS)
}
