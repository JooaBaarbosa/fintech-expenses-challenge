import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/transactions', label: 'Transações', end: false },
  { to: '/categories', label: 'Categorias', end: false },
]

export function Layout() {
  const { user, signOut } = useAuth()

  return (
    <div className="layout">
      <header className="topbar">
        <span className="brand">Fintech</span>
        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-user">
          <span>{user?.name}</span>
          <button type="button" className="button button-ghost" onClick={signOut}>
            Sair
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
