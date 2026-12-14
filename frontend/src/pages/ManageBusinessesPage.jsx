import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { businessApi, categoryApi } from '../services/api'

const emptyForm = {
  namaUsaha: '',
  businessId: '',
  namaPemilik: '',
  alamat: '',
  categoriesId: '',
}

export default function ManageBusinessesPage() {
  const { user } = useAuth()
  const [businesses, setBusinesses] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [businessResult, categoryResult] = await Promise.all([
        businessApi.getAll({ limit: 50 }),
        categoryApi.getAll(),
      ])
      setBusinesses(businessResult.data)
      setCategories(categoryResult)
    } catch (requestError) {
      setError(requestError.message || 'Data tidak dapat dimuat.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([businessApi.getAll({ limit: 50 }), categoryApi.getAll()])
      .then(([businessResult, categoryResult]) => {
        if (!active) return
        setBusinesses(businessResult.data)
        setCategories(categoryResult)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Data tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId('')
  }

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleEdit = (business) => {
    setEditingId(business._id)
    setForm({
      namaUsaha: business.namaUsaha || '',
      businessId: business.businessId || '',
      namaPemilik: business.pemilik?.nama || '',
      alamat: business.pemilik?.alamat || '',
      categoriesId: business.categoriesId?._id || '',
    })
    setNotice('')
    document.getElementById('business-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      namaUsaha: form.namaUsaha.trim(),
      businessId: form.businessId.trim(),
      pemilik: { nama: form.namaPemilik.trim(), alamat: form.alamat.trim() },
      ...(form.categoriesId && { categoriesId: form.categoriesId }),
    }

    try {
      if (editingId) {
        await businessApi.update(editingId, payload)
        setNotice('Data usaha berhasil diperbarui.')
      } else {
        await businessApi.create(payload)
        setNotice('Data usaha berhasil ditambahkan.')
      }
      resetForm()
      await loadData()
    } catch (requestError) {
      setError(requestError.message || 'Data tidak dapat disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (business) => {
    if (!window.confirm(`Hapus usaha “${business.namaUsaha}”? Tindakan ini tidak dapat dibatalkan.`)) return
    setError('')
    setNotice('')
    try {
      await businessApi.remove(business._id)
      setNotice(`Usaha “${business.namaUsaha}” berhasil dihapus.`)
      await loadData()
    } catch (requestError) {
      setError(requestError.message || 'Data tidak dapat dihapus.')
    }
  }

  return (
    <section className="manage-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Area privat · {user?.role === 'admin' ? 'Administrator' : 'Pengguna'}</span>
          <h1>Kelola usaha</h1>
        </div>
        <span className="count-badge">{businesses.length} usaha</span>
      </div>

      <div className="manage-intro">
        <p>Tambah, lihat, dan ubah data usaha. Penghapusan hanya tersedia untuk akun admin.</p>
        <Link className="back-link" to="/business">Lihat direktori publik →</Link>
      </div>

      <form className="form-card manage-form" id="business-form" onSubmit={handleSubmit}>
        <div className="manage-form-heading">
          <div>
            <span className="eyebrow">{editingId ? 'Perbarui data' : 'Data baru'}</span>
            <h2>{editingId ? 'Edit usaha' : 'Tambah usaha'}</h2>
          </div>
          {editingId && <button className="button secondary" type="button" onClick={resetForm}>Batal edit</button>}
        </div>
        <div className="form-fields-grid">
          <label className="form-field"><span>Nama usaha</span><input name="namaUsaha" required maxLength="120" value={form.namaUsaha} onChange={handleChange} /></label>
          <label className="form-field"><span>ID usaha</span><input name="businessId" required maxLength="40" value={form.businessId} onChange={handleChange} /></label>
          <label className="form-field"><span>Nama pemilik</span><input name="namaPemilik" value={form.namaPemilik} onChange={handleChange} /></label>
          <label className="form-field"><span>Kota / alamat</span><input name="alamat" value={form.alamat} onChange={handleChange} /></label>
          <label className="form-field"><span>Kategori</span>
            <select name="categoriesId" value={form.categoriesId} onChange={handleChange}>
              <option value="">Tanpa kategori</option>
              {categories.map((category) => <option value={category._id} key={category._id}>{category.namaKategori}</option>)}
            </select>
          </label>
        </div>
        <button className="button primary form-submit" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : editingId ? 'Simpan perubahan' : 'Tambah usaha'}</button>
      </form>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      <div className="manage-list-heading"><h2>Data usaha</h2><button className="button secondary" type="button" onClick={loadData}>Muat ulang</button></div>
      {loading ? <div className="state">Memuat data usaha…</div> : businesses.length === 0 ? (
        <div className="state">Belum ada data usaha.</div>
      ) : (
        <div className="manage-list">
          {businesses.map((business) => (
            <article className="manage-row" key={business._id}>
              <div className="manage-business-info">
                <span className="business-id">{business.businessId}</span>
                <h3>{business.namaUsaha}</h3>
                <p>{business.pemilik?.nama || 'Pemilik belum tersedia'} · {business.pemilik?.alamat || 'Alamat belum tersedia'}</p>
              </div>
              <div className="manage-actions">
                <button className="button secondary" type="button" onClick={() => handleEdit(business)}>Edit</button>
                {user?.role === 'admin' && <button className="button danger" type="button" onClick={() => handleDelete(business)}>Hapus</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
