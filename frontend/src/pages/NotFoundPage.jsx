import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="state">
      <span className="eyebrow">404</span>
      <h1>Halaman tidak ditemukan</h1>
      <Link className="button primary" to="/">Kembali ke beranda</Link>
    </section>
  )
}
