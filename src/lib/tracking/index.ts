import { getActiveConfig } from './config'
import { startConnectionCheck } from './connection'
import type { TrackingEventName, TrackingEvents } from './events'

export { toTrackingOrder, toTrackingProduct } from './events'
export type { TrackingEventName, TrackingEvents, TrackingProduct } from './events'

interface TrackingUserTraits {
  name?: string
  email?: string
  [key: string]: unknown
}

/**
 * O envio de eventos fica ativo quando há credenciais do RudderStack
 * configuradas (Administração > RudderStack). Sem credenciais, tudo é no-op.
 */
export function isTrackingEnabled(): boolean {
  return Boolean(getActiveConfig().writeKey)
}

const isDebug = import.meta.env.DEV

let enabled = false

function logDebug(...args: unknown[]) {
  if (isDebug) {
    // eslint-disable-next-line no-console
    console.debug('[tracking]', ...args)
  }
}

/**
 * Habilita (ou não) o envio de eventos para o RudderStack.
 *
 * O carregamento do SDK em si acontece via o snippet oficial embutido em
 * `index.html` — ele já chama `rudderanalytics.load(writeKey, dataPlaneUrl)`
 * sozinho e cria `window.rudderanalytics` imediatamente (mesmo antes do
 * script real do CDN terminar de baixar, usando um buffer de chamadas).
 *
 * Esta função apenas decide se o helper vai de fato encaminhar chamadas para
 * `window.rudderanalytics` (`track`/`identify`/`page`/`reset`) ou operar em
 * modo no-op (sem credenciais configuradas), logando no
 * console em vez de enviar dados reais.
 */
export function initTracking(): void {
  startConnectionCheck()

  if (!isTrackingEnabled()) {
    logDebug('sem credenciais do RudderStack — configure em Administração > RudderStack')
    enabled = false
    return
  }

  if (typeof window === 'undefined' || !window.rudderanalytics) {
    logDebug('window.rudderanalytics não encontrado — verifique o snippet em index.html')
    enabled = false
    return
  }

  enabled = true
  logDebug('habilitado — eventos serão enviados via window.rudderanalytics')
}

/**
 * Identifica o usuário logado, associando eventos futuros a ele.
 * Chame no login; chame `resetTracking()` no logout.
 */
export function identifyUser(userId: string, traits?: TrackingUserTraits): void {
  logDebug('identify', userId, traits)
  if (!enabled) return
  window.rudderanalytics?.identify(userId, traits)
}

/**
 * Registra uma visualização de página/rota.
 */
export function trackPage(name: string, properties?: Record<string, unknown>): void {
  logDebug('page', name, properties)
  if (!enabled) return
  window.rudderanalytics?.page(name, properties)
}

/**
 * Envia um evento de produto/interface. O nome e o formato das properties
 * são restritos ao catálogo definido em `events.ts`, garantindo consistência
 * entre todos os pontos de instrumentação da aplicação.
 */
export function track<TEvent extends TrackingEventName>(
  event: TEvent,
  properties: TrackingEvents[TEvent],
): void {
  logDebug('track', event, properties)
  if (!enabled) return
  window.rudderanalytics?.track(event, properties as Record<string, unknown>)
}

/**
 * Limpa a identidade do usuário atual (chamar no logout).
 */
export function resetTracking(): void {
  logDebug('reset')
  if (!enabled) return
  window.rudderanalytics?.reset()
}
