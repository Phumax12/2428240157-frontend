import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { businessApi, categoryApi } from '../services/api'

export default function BusinessesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [businesses, setBusinesses] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const kategori = searchParams.get('kategori') || ''
  const alamat = searchParams.get('alamat') || ''
  const page = Number(searchParams.get('page') || 1)

  useEffect(() => {
    categoryApi.getAll().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    setStatus('loading')
    businessApi.getAll({ page, limit: 9, ...(kategori && { kategori }), ...(alamat && { alamat }) })
      .then((data) => {
        setBusinesses(data.data)
        setPagination({ page: data.page, totalPages: data.totalPages, total: data.total })
        setStatus('ready')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('error')
      })
  }, [kategori, alamat, page])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setSearchParams(next)
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Direktori</span>
          <h1>Daftar usaha</h1>
        </div>
        <span className="count-badge">{pagination.total} usaha</span>
      </div>

      <div className="filters">
        <label>
          <span>Kategori</span>
          <select value={kategori} onChange={(event) => updateParam('kategori', event.target.value)}>
            <option value="">Semua kategori</option>
            {categories.map((item) => (
              <option key={item._id} value={item.kodeKategori}>{item.namaKategori}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Kota / alamat</span>
          <input
            value={alamat}
            onChange={(event) => updateParam('alamat', event.target.value)}
            placeholder="Contoh: Palembang"
          />
        </label>
      </div>

      {status === 'loading' && <div className="state">Memuat data usaha…</div>}
      {status === 'error' && <div className="state error">{error}</div>}
      {status === 'ready' && (
        <>
          {businesses.length === 0 ? (
            <div className="state">Belum ada usaha yang cocok dengan filter.</div>
          ) : (
            <div className="business-grid">
              {businesses.map((business) => (
                <Link className="business-card" key={business._id} to={`/business/${business._id}`}>
                  <div className="card-top">
                    <span className="business-id">{business.businessId}</span>
                    <span className="category-pill">
                      {business.categoriesId?.namaKategori || 'Tanpa kategori'}
                    </span>
                  </div>
                  <h2>{business.namaUsaha}</h2>
                  <div className="owner-info">
                    <span>{business.pemilik?.nama || 'Pemilik belum tersedia'}</span>
                    <span>{business.pemilik?.alamat || 'Alamat belum tersedia'}</span>
                  </div>
                  <span className="card-link">Lihat detail →</span>
                </Link>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}>← Sebelumnya</button>
              <span>Halaman {pagination.page} dari {pagination.totalPages}</span>
              <button disabled={page >= pagination.totalPages} onClick={() => updateParam('page', String(page + 1))}>Berikutnya →</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
