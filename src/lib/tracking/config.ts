/**
 * Credenciais do RudderStack, definidas só em runtime pela administração (nada
 * fica no código nem no .env). O snippet de index.html lê a mesma
 * chave de localStorage antes de carregar o SDK; por isso, trocar as
 * credenciais exige recarregar a página (o SDK só é inicializado uma vez).
 */
export const RUDDER_STORAGE_KEY = 'electro-store:rudderstack'

export interface RudderCredentials {
  writeKey: string
  dataPlaneUrl: string
}

export function normalizeDataPlaneUrl(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

export function readStoredCredentials(): RudderCredentials | null {
  try {
    const raw = window.localStorage.getItem(RUDDER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<RudderCredentials>
    if (parsed.writeKey && parsed.dataPlaneUrl) {
      return { writeKey: parsed.writeKey, dataPlaneUrl: parsed.dataPlaneUrl }
    }
  } catch {
    // valor corrompido: trata como não configurado
  }
  return null
}

export function saveCredentials(credentials: RudderCredentials): void {
  window.localStorage.setItem(
    RUDDER_STORAGE_KEY,
    JSON.stringify({
      writeKey: credentials.writeKey.trim(),
      dataPlaneUrl: normalizeDataPlaneUrl(credentials.dataPlaneUrl),
    }),
  )
}

export function clearCredentials(): void {
  window.localStorage.removeItem(RUDDER_STORAGE_KEY)
}

/** Configuração efetivamente usada pelo snippet nesta carga de página. */
export function getActiveConfig(): RudderRuntimeConfig {
  return window.__rudderConfig ?? { writeKey: '', dataPlaneUrl: '', source: 'none' }
}

export type TestResult =
  | { ok: true }
  | { ok: false; reason: 'network' | 'rejected'; status?: number }

/**
 * Teste ativo: envia um evento `rudderstack_connection_test` ao data plane.
 * Uma resposta 2xx confirma data plane acessível e write key aceita; 4xx
 * indica write key recusada; falha de rede indica data plane inacessível.
 */
export async function testCredentials(credentials: RudderCredentials): Promise<TestResult> {
  const url = `${normalizeDataPlaneUrl(credentials.dataPlaneUrl)}/v1/track`
  try {
    const response = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${btoa(`${credentials.writeKey.trim()}:`)}`,
      },
      body: JSON.stringify({
        anonymousId: 'arche-connection-test',
        event: 'rudderstack_connection_test',
        properties: { source: 'arche-admin' },
      }),
    })
    return response.ok ? { ok: true } : { ok: false, reason: 'rejected', status: response.status }
  } catch {
    return { ok: false, reason: 'network' }
  }
}
