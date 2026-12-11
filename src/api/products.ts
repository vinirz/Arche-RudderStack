import { categories, products as seedProducts } from '../data/products'
import { readList, STORE_KEYS, writeList } from '../lib/localStore'
import type { Category, Product } from '../types/product'

const SIMULATED_DELAY = 350

function delay<T>(value: T, ms = SIMULATED_DELAY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export function listProducts(): Product[] {
  return readList<Product>(STORE_KEYS.products, () => seedProducts)
}

export function saveProducts(list: Product[]): void {
  writeList(STORE_KEYS.products, list)
}

export interface ProductFilters {
  category?: Category | 'all'
  search?: string
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  let result = listProducts()

  if (filters.category && filters.category !== 'all') {
    result = result.filter((p) => p.category === filters.category)
  }

  if (filters.search && filters.search.trim().length > 0) {
    const term = filters.search.trim().toLowerCase()
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term),
    )
  }

  return delay(result)
}

export async function fetchProductById(id: string): Promise<Product | undefined> {
  return delay(listProducts().find((p) => p.id === id))
}

export async function fetchCategories() {
  return delay(categories)
}
