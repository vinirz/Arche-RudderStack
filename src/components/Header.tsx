import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { isAdmin } from '../types/user'
import { initials } from '../utils/initials'
import { Icon } from './Icon'
import { LogoMark } from './LogoMark'

export function Header() {
  const { totalItems } = useCart()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  function handleLogout() {
    logout()
    setMenuOpen(false)
    navigate({ to: '/' })
  }

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to="/" className="wordmark" aria-label="Arché, página inicial">
          <LogoMark />
          Arché
        </Link>

        <nav className="header-nav" aria-label="Principal">
          <Link to="/" className="nav-link" activeOptions={{ exact: true }}>
            Catálogo
          </Link>
          {isAuthenticated && (
            <Link to="/orders" className="nav-link">
              Pedidos
            </Link>
          )}
          {isAdmin(user) && (
            <Link to="/admin" search={{ tab: 'products' }} className="nav-link">
              Administração
            </Link>
          )}
        </nav>

        <div className="header-actions">
          {isAuthenticated ? (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-menu-trigger"
                aria-expanded={menuOpen}
                aria-haspopup="true"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span className="user-avatar" aria-hidden="true">
                  {initials(user?.name)}
                </span>
                <span className="user-name">{user?.name.split(' ')[0]}</span>
              </button>
              {menuOpen && (
                <div className="user-menu-dropdown">
                  <span className="user-email">{user?.email}</span>
                  <Link to="/orders" className="dropdown-link" onClick={() => setMenuOpen(false)}>
                    Meus pedidos
                  </Link>
                  {isAdmin(user) && (
                    <Link
                      to="/admin"
                      search={{ tab: 'products' }}
                      className="dropdown-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      Administração
                    </Link>
                  )}
                  <button type="button" className="dropdown-link" onClick={handleLogout}>
                    Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-link login-link">
              <Icon name="user" size={18} />
              <span>Entrar</span>
            </Link>
          )}

          <Link to="/cart" className="cart-link" aria-label={`Abrir sacola, ${totalItems} itens`}>
            <Icon name="bag" size={20} />
            <span className="cart-count" data-empty={totalItems === 0}>
              {totalItems}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
