import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <span className="eyebrow">Direktori digital</span>
        <h1>Temukan usaha lokal terbaik di sekitarmu</h1>
        <p>
          Jelajahi profil usaha, pemilik, lokasi, dan kategori dalam satu
          tampilan yang mudah digunakan.
        </p>
        <div className="hero-actions">
          <Link className="button primary" to="/business">Lihat daftar usaha</Link>
          <Link className="button secondary" to="/categories">Telusuri kategori</Link>
        </div>
      </div>
      <div className="hero-panel">
        <div className="stat-card"><strong>25+</strong><span>Usaha lokal</span></div>
        <div className="stat-card"><strong>3</strong><span>Kategori utama</span></div>
        <div className="stat-card wide"><strong>Ekosistem UMKM</strong><span>Informasi terpusat</span></div>
      </div>
    </section>
  )
}
