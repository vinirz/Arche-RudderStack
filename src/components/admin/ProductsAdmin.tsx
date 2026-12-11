import { useMemo, useState } from 'react'
import { AdminError, createProduct, deleteProduct, updateProduct, type ProductInput } from '../../api/admin'
import { listProducts } from '../../api/products'
import { categories } from '../../data/products'
import type { Category, Product } from '../../types/product'
import { formatCurrency } from '../../utils/currency'
import { PlateImage } from '../PlateImage'
import { useAdminData } from './useAdminData'

function specsToText(specs: Record<string, string>): string {
  return Object.entries(specs)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
}

function textToSpecs(text: string): Record<string, string> {
  const specs: Record<string, string> = {}
  for (const line of text.split('\n')) {
    const i = line.indexOf(':')
    if (i < 1) continue
    const key = line.slice(0, i).trim()
    const value = line.slice(i + 1).trim()
    if (key && value) specs[key] = value
  }
  return specs
}

interface FormState {
  name: string
  brand: string
  category: Category
  price: string
  originalPrice: string
  image: string
  description: string
  specs: string
  inStock: boolean
  isNew: boolean
}

const emptyForm: FormState = {
  name: '',
  brand: '',
  category: 'smartphones',
  price: '',
  originalPrice: '',
  image: '',
  description: '',
  specs: '',
  inStock: true,
  isNew: false,
}

function toForm(p: Product): FormState {
  return {
    name: p.name,
    brand: p.brand,
    category: p.category,
    price: String(p.price),
    originalPrice: p.originalPrice ? String(p.originalPrice) : '',
    image: p.image,
    description: p.description,
    specs: specsToText(p.specs),
    inStock: p.inStock,
    isNew: Boolean(p.isNew),
  }
}

function toInput(f: FormState): ProductInput {
  return {
    name: f.name,
    brand: f.brand,
    category: f.category,
    price: Number(f.price.replace(',', '.')),
    originalPrice: f.originalPrice ? Number(f.originalPrice.replace(',', '.')) : undefined,
    image: f.image,
    description: f.description,
    specs: textToSpecs(f.specs),
    inStock: f.inStock,
    isNew: f.isNew,
  }
}

export function ProductsAdmin() {
  const { version, refresh } = useAdminData()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const products = useMemo(() => listProducts(), [version])
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return products
    return products.filter((p) =>
      [p.name, p.brand, p.id, p.category].some((v) => v.toLowerCase().includes(term)),
    )
  }, [products, query])

  function openNew() {
    setForm(emptyForm)
    setEditing('new')
    setError(null)
    setNotice(null)
  }

  function openEdit(p: Product) {
    setForm(toForm(p))
    setEditing(p.id)
    setError(null)
    setNotice(null)
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const input = toInput(form)
      if (editing === 'new') {
        const created = createProduct(input)
        setNotice(`Produto ${created.id} criado.`)
      } else if (editing) {
        updateProduct(editing, input)
        setNotice(`Produto ${editing} atualizado.`)
      }
      setEditing(null)
      refresh()
    } catch (err) {
      setError(err instanceof AdminError ? err.message : 'Não foi possível salvar.')
    }
  }

  function handleDelete(id: string) {
    deleteProduct(id)
    setConfirmId(null)
    setNotice(`Produto ${id} removido.`)
    refresh()
  }

  if (editing) {
    return (
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-head">
          <h2>{editing === 'new' ? 'Novo produto' : `Editar ${editing}`}</h2>
          <button type="button" className="text-link" onClick={() => setEditing(null)}>
            Cancelar
          </button>
        </div>

        <div className="form-grid">
          <label className="form-field span-2">
            <span>Nome</span>
            <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </label>
          <label className="form-field">
            <span>Marca</span>
            <input value={form.brand} onChange={(e) => set('brand', e.target.value)} required />
          </label>
          <label className="form-field">
            <span>Categoria</span>
            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value as Category)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Preço (R$)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              required
            />
          </label>
          <label className="form-field">
            <span>Preço original (opcional)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={form.originalPrice}
              onChange={(e) => set('originalPrice', e.target.value)}
            />
          </label>
          <label className="form-field span-2">
            <span>URL da imagem</span>
            <input
              type="url"
              value={form.image}
              onChange={(e) => set('image', e.target.value)}
              placeholder="https://"
            />
          </label>
          <label className="form-field span-2">
            <span>Descrição</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </label>
          <label className="form-field span-2">
            <span>Especificações (uma por linha, no formato Chave: valor)</span>
            <textarea
              rows={6}
              value={form.specs}
              onChange={(e) => set('specs', e.target.value)}
              placeholder={'Tela: 6.7" AMOLED\nRAM: 12GB'}
            />
          </label>
        </div>

        <div className="admin-checks">
          <label className="check-field">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => set('inStock', e.target.checked)}
            />
            <span>Em estoque</span>
          </label>
          <label className="check-field">
            <input
              type="checkbox"
              checked={form.isNew}
              onChange={(e) => set('isNew', e.target.checked)}
            />
            <span>Marcar como novo</span>
          </label>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-form-actions">
          <button type="submit" className="btn-primary">
            Salvar produto
          </button>
        </div>
      </form>
    )
  }

  return (
    <section aria-labelledby="admin-produtos">
      <div className="admin-toolbar">
        <h2 id="admin-produtos">Produtos</h2>
        <input
          type="search"
          className="admin-search"
          placeholder="Filtrar por nome, marca ou código"
          aria-label="Filtrar produtos"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className="btn-primary btn-sm" onClick={openNew}>
          Novo produto
        </button>
      </div>

      <p className="admin-notice" role="status">
        {notice}
      </p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Produto</th>
              <th scope="col">Categoria</th>
              <th scope="col" className="num">
                Preço
              </th>
              <th scope="col">Estoque</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="admin-product">
                    <span className="admin-thumb plate">
                      <PlateImage src={p.image} alt={p.name} />
                    </span>
                    <span>
                      <strong>{p.name}</strong>
                      <span className="catalog-no">
                        {p.brand} · {p.id}
                      </span>
                    </span>
                  </div>
                </td>
                <td>{categories.find((c) => c.id === p.category)?.label ?? p.category}</td>
                <td className="num">{formatCurrency(p.price)}</td>
                <td>
                  <span className={p.inStock ? 'in-stock' : 'out-of-stock'}>
                    {p.inStock ? 'Em estoque' : 'Indisponível'}
                  </span>
                </td>
                <td className="actions">
                  {confirmId === p.id ? (
                    <>
                      <button
                        type="button"
                        className="text-link danger"
                        onClick={() => handleDelete(p.id)}
                      >
                        Confirmar remoção
                      </button>
                      <button type="button" className="text-link" onClick={() => setConfirmId(null)}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="text-link" onClick={() => openEdit(p)}>
                        Editar
                      </button>
                      <button type="button" className="text-link" onClick={() => setConfirmId(p.id)}>
                        Remover
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="admin-empty">Nenhum produto encontrado.</p>}
      </div>
    </section>
  )
}
