import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { businessApi } from '../services/api'

export default function BusinessDetailPage() {
  const { id } = useParams()
  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    businessApi.getById(id)
      .then((data) => {
        setBusiness(data)
        setStatus('ready')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('error')
      })
  }, [id])

  if (status === 'loading') return <div className="state">Memuat detail usaha…</div>
  if (status === 'error') return <div className="state error">{error}</div>

  return (
    <section>
      <Link className="back-link" to="/business">← Kembali ke daftar</Link>
      <article className="detail-card">
        <div className="detail-header">
          <span className="business-id">{business.businessId}</span>
          <span className="category-pill">
            {business.categoriesId?.namaKategori || 'Tanpa kategori'}
          </span>
        </div>
        <h1>{business.namaUsaha}</h1>
        <div className="detail-grid">
          <div><span>Nama pemilik</span><strong>{business.pemilik?.nama || '-'}</strong></div>
          <div><span>Alamat</span><strong>{business.pemilik?.alamat || '-'}</strong></div>
          <div><span>Kode kategori</span><strong>{business.categoriesId?.kodeKategori || '-'}</strong></div>
          <div><span>Didaftarkan</span><strong>{new Date(business.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</strong></div>
        </div>
      </article>
    </section>
  )
}
