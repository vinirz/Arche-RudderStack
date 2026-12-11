import { categories } from '../data/products'
import type { Category } from '../types/product'

interface CategoryFilterProps {
  selected: Category | 'all'
  onSelect: (category: Category | 'all') => void
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="category-filter" role="group" aria-label="Filtrar por categoria">
      <button
        type="button"
        aria-pressed={selected === 'all'}
        className="category-chip"
        onClick={() => onSelect('all')}
      >
        Todos
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          aria-pressed={selected === cat.id}
          className="category-chip"
          onClick={() => onSelect(cat.id)}
        >
          {cat.label}
        </button>
      ))}
    </div>
  )
}
