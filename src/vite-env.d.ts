/// <reference types="vite/client" />

/**
 * Global `window.rudderanalytics` criada pelo snippet oficial do RudderStack
 * (ver <script> em index.html). Antes do SDK real carregar via CDN, cada
 * método é um stub que empilha a chamada em um array (buffer) para replay
 * posterior — por isso as assinaturas abaixo cobrem só o que o helper em
 * src/lib/tracking/index.ts efetivamente usa.
 *
 * Referência: https://www.rudderstack.com/docs/sources/event-streams/sdks/rudderstack-javascript-sdk/
 */
interface RudderAnalyticsSnippet {
  snippetExecuted?: boolean
  load: (writeKey: string, dataPlaneUrl: string, options?: Record<string, unknown>) => void
  page: (name?: string, properties?: Record<string, unknown>) => void
  track: (event: string, properties?: Record<string, unknown>) => void
  identify: (userId: string, traits?: Record<string, unknown>) => void
  reset: (resetAnonymousId?: boolean) => void
  ready: (callback: () => void) => void
}

interface RudderRuntimeConfig {
  writeKey: string
  dataPlaneUrl: string
  /** `local` = salvo na administração (localStorage); `none` = não configurado. */
  source: 'local' | 'none'
}

interface Window {
  rudderanalytics?: RudderAnalyticsSnippet
  /** Resolvida pelo snippet de index.html antes de carregar o SDK. */
  __rudderConfig?: RudderRuntimeConfig
  /** `true` quando o script do SDK no CDN não carregou. */
  __rudderSdkFailed?: boolean
}
