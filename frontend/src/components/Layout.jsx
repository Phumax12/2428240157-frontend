import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="navbar">
        <NavLink className="brand" to="/" end>
          <span className="brand-mark">K</span>
          <span>Katalog Lokal</span>
        </NavLink>
        <nav className="nav-links" aria-label="Navigasi utama">
          <NavLink to="/">Beranda</NavLink>
          <NavLink to="/business">Usaha</NavLink>
          <NavLink to="/categories">Kategori</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/manage-businesses">Kelola</NavLink>
              {user?.role === 'admin' && <NavLink to="/manage-categories">Kelola kategori</NavLink>}
              <NavLink to="/form-data">Form Data</NavLink>
              <span className="nav-user">{user?.nama} · {user?.role}</span>
              <button className="nav-logout" type="button" onClick={logout}>Keluar</button>
            </>
          ) : (
            <>
              <NavLink to="/register">Daftar</NavLink>
              <NavLink to="/login">Login</NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="page-content">
        <Outlet />
      </main>
      <footer className="footer">
        Sistem Informasi Usaha Lokal · Kuis PBR
      </footer>
    </div>
  )
}
