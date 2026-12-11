export type Category =
  | 'smartphones'
  | 'laptops'
  | 'audio'
  | 'tv'
  | 'gaming'
  | 'wearables'

export interface Product {
  id: string
  name: string
  brand: string
  category: Category
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  image: string
  description: string
  specs: Record<string, string>
  inStock: boolean
  isNew?: boolean
}
