import type { Category, Product } from '../types/product'
import type { MockUser, UserRole } from '../types/user'
import { removeKey, STORE_KEYS, writeList } from '../lib/localStore'
import { listUsers } from './auth'
import { listProducts, saveProducts } from './products'

export class AdminError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AdminError'
  }
}

/* ------------------------------ Produtos ------------------------------ */

export interface ProductInput {
  name: string
  brand: string
  category: Category
  price: number
  originalPrice?: number
  image: string
  description: string
  specs: Record<string, string>
  inStock: boolean
  isNew: boolean
}

const ID_PREFIX: Record<Category, string> = {
  smartphones: 'sm',
  laptops: 'lp',
  audio: 'au',
  tv: 'tv',
  gaming: 'gm',
  wearables: 'we',
}

function nextProductId(list: Product[], category: Category): string {
  const prefix = ID_PREFIX[category]
  const max = list
    .filter((p) => p.id.startsWith(`${prefix}-`))
    .map((p) => Number(p.id.slice(prefix.length + 1)))
    .filter((n) => Number.isFinite(n))
    .reduce((a, b) => Math.max(a, b), 0)
  return `${prefix}-${String(max + 1).padStart(3, '0')}`
}

function validateProduct(input: ProductInput) {
  if (!input.name.trim()) throw new AdminError('Informe o nome do produto.')
  if (!input.brand.trim()) throw new AdminError('Informe a marca.')
  if (!(input.price > 0)) throw new AdminError('O preço precisa ser maior que zero.')
  if (input.originalPrice !== undefined && input.originalPrice <= input.price) {
    throw new AdminError('O preço original precisa ser maior que o preço atual.')
  }
}

function cleanProduct(input: ProductInput) {
  return {
    ...input,
    name: input.name.trim(),
    brand: input.brand.trim(),
    image: input.image.trim(),
    description: input.description.trim(),
    originalPrice: input.originalPrice,
  }
}

export function createProduct(input: ProductInput): Product {
  validateProduct(input)
  const list = listProducts()
  const product: Product = {
    id: nextProductId(list, input.category),
    rating: 0,
    reviewCount: 0,
    ...cleanProduct(input),
  }
  saveProducts([...list, product])
  return product
}

export function updateProduct(id: string, input: ProductInput): Product {
  validateProduct(input)
  const list = listProducts()
  const current = list.find((p) => p.id === id)
  if (!current) throw new AdminError('Produto não encontrado.')
  const updated: Product = { ...current, ...cleanProduct(input) }
  saveProducts(list.map((p) => (p.id === id ? updated : p)))
  return updated
}

export function deleteProduct(id: string): void {
  saveProducts(listProducts().filter((p) => p.id !== id))
}

/* ------------------------------ Usuários ------------------------------ */

export interface UserInput {
  name: string
  email: string
  /** Vazio na edição = manter a senha atual. */
  password: string
  role: UserRole
}

function saveUsers(list: MockUser[]) {
  writeList(STORE_KEYS.users, list)
}

function validateUser(input: UserInput, list: MockUser[], currentId?: string) {
  if (!input.name.trim()) throw new AdminError('Informe o nome.')
  const email = input.email.trim().toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AdminError('Informe um e-mail válido.')
  if (list.some((u) => u.id !== currentId && u.email.toLowerCase() === email)) {
    throw new AdminError('Já existe um usuário com esse e-mail.')
  }
}

export function createUser(input: UserInput): MockUser {
  const list = listUsers()
  validateUser(input, list)
  if (input.password.length < 6) throw new AdminError('A senha precisa ter ao menos 6 caracteres.')
  const user: MockUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    avatar: '',
    role: input.role,
  }
  saveUsers([...list, user])
  return user
}

export function updateUser(id: string, input: UserInput): MockUser {
  const list = listUsers()
  const current = list.find((u) => u.id === id)
  if (!current) throw new AdminError('Usuário não encontrado.')
  validateUser(input, list, id)
  if (input.password && input.password.length < 6) {
    throw new AdminError('A senha precisa ter ao menos 6 caracteres.')
  }
  const demotingLastAdmin =
    current.role === 'admin' &&
    input.role !== 'admin' &&
    list.filter((u) => u.role === 'admin').length === 1
  if (demotingLastAdmin) throw new AdminError('Mantenha ao menos um administrador.')

  const updated: MockUser = {
    ...current,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password || current.password,
    role: input.role,
  }
  saveUsers(list.map((u) => (u.id === id ? updated : u)))
  return updated
}

export function deleteUser(id: string, currentUserId: string | undefined): void {
  if (id === currentUserId) throw new AdminError('Você não pode remover o próprio usuário.')
  const list = listUsers()
  const target = list.find((u) => u.id === id)
  if (target?.role === 'admin' && list.filter((u) => u.role === 'admin').length === 1) {
    throw new AdminError('Mantenha ao menos um administrador.')
  }
  saveUsers(list.filter((u) => u.id !== id))
}

/* ------------------------------ Geral ------------------------------ */

/** Apaga as edições locais de produtos e usuários; volta às sementes do repositório. */
export function resetCatalogAndUsers(): void {
  removeKey(STORE_KEYS.products)
  removeKey(STORE_KEYS.users)
}
