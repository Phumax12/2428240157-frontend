import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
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
