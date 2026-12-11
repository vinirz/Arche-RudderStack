/**
 * Persistência local (localStorage) para os dados editáveis da loja. Cada
 * chave guarda a lista completa; na primeira leitura ela é semeada com os
 * dados de demonstração do repositório.
 */
export const STORE_KEYS = {
  products: 'electro-store:products',
  users: 'electro-store:users',
  orders: 'electro-store:orders',
} as const

export function readList<T>(key: string, seed: () => T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) return parsed as T[]
    }
  } catch {
    // dado corrompido ou storage indisponível: cai para a semente
  }
  return seed()
}

export function writeList<T>(key: string, list: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // localStorage indisponível: a alteração vale só até recarregar
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignora
  }
}
