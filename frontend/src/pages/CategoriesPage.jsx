import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryApi } from '../services/api'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    categoryApi.getAll()
      .then((data) => {
        setCategories(data)
        setStatus('ready')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('error')
      })
  }, [])

  if (status === 'loading') return <div className="state">Memuat kategori…</div>
  if (status === 'error') return <div className="state error">{error}</div>

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Eksplorasi</span>
          <h1>Kategori usaha</h1>
        </div>
        <span className="count-badge">{categories.length} kategori</span>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <Link
            className="category-card"
            key={category._id}
            to={`/business?kategori=${encodeURIComponent(category.kodeKategori)}`}
          >
            <span className="category-code">{category.kodeKategori}</span>
            <h2>{category.namaKategori}</h2>
            <span>Lihat usaha →</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
