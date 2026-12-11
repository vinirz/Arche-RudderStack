import { useMemo, useState } from 'react'
import { AdminError, createUser, deleteUser, updateUser, type UserInput } from '../../api/admin'
import { listUsers } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import type { MockUser, UserRole } from '../../types/user'
import { useAdminData } from './useAdminData'

const emptyForm: UserInput = { name: '', email: '', password: '', role: 'customer' }

const roleLabels: Record<UserRole, string> = {
  customer: 'Cliente',
  admin: 'Administrador',
}

export function UsersAdmin() {
  const { user: currentUser } = useAuth()
  const { version, refresh } = useAdminData()
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<UserInput>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const users = useMemo(() => listUsers(), [version])

  function openNew() {
    setForm(emptyForm)
    setEditing('new')
    setError(null)
    setNotice(null)
  }

  function openEdit(u: MockUser) {
    setForm({ name: u.name, email: u.email, password: '', role: u.role ?? 'customer' })
    setEditing(u.id)
    setError(null)
    setNotice(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      if (editing === 'new') {
        createUser(form)
        setNotice('Usuário criado.')
      } else if (editing) {
        updateUser(editing, form)
        setNotice('Usuário atualizado.')
      }
      setEditing(null)
      refresh()
    } catch (err) {
      setError(err instanceof AdminError ? err.message : 'Não foi possível salvar.')
    }
  }

  function handleDelete(id: string) {
    try {
      deleteUser(id, currentUser?.id)
      setNotice('Usuário removido.')
      refresh()
    } catch (err) {
      setNotice(null)
      setError(err instanceof AdminError ? err.message : 'Não foi possível remover.')
    }
    setConfirmId(null)
  }

  if (editing) {
    const isNew = editing === 'new'
    return (
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-head">
          <h2>{isNew ? 'Novo usuário' : 'Editar usuário'}</h2>
          <button type="button" className="text-link" onClick={() => setEditing(null)}>
            Cancelar
          </button>
        </div>
        <div className="form-grid">
          <label className="form-field">
            <span>Nome</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label className="form-field">
            <span>E-mail</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label className="form-field">
            <span>{isNew ? 'Senha' : 'Nova senha (vazio mantém a atual)'}</span>
            <input
              type="text"
              autoComplete="off"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={isNew}
            />
          </label>
          <label className="form-field">
            <span>Perfil</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
            >
              <option value="customer">Cliente</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="admin-form-actions">
          <button type="submit" className="btn-primary">
            Salvar usuário
          </button>
        </div>
      </form>
    )
  }

  return (
    <section aria-labelledby="admin-usuarios">
      <div className="admin-toolbar">
        <h2 id="admin-usuarios">Usuários</h2>
        <button type="button" className="btn-primary btn-sm" onClick={openNew}>
          Novo usuário
        </button>
      </div>

      <p className="admin-notice" role="status">
        {error ? <span className="form-error">{error}</span> : notice}
      </p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">E-mail</th>
              <th scope="col">Perfil</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="admin-name">
                    <strong>{u.name}</strong>
                    {u.id === currentUser?.id && <span className="mark">você</span>}
                  </div>
                </td>
                <td>{u.email}</td>
                <td>{roleLabels[u.role ?? 'customer']}</td>
                <td className="actions">
                  {confirmId === u.id ? (
                    <>
                      <button
                        type="button"
                        className="text-link danger"
                        onClick={() => handleDelete(u.id)}
                      >
                        Confirmar remoção
                      </button>
                      <button type="button" className="text-link" onClick={() => setConfirmId(null)}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="text-link" onClick={() => openEdit(u)}>
                        Editar
                      </button>
                      {u.id !== currentUser?.id && (
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => {
                            setError(null)
                            setConfirmId(u.id)
                          }}
                        >
                          Remover
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
