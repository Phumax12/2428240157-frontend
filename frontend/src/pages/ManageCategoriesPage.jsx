import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { categoryApi } from '../services/api'

const emptyForm = { namaKategori: '' }

export default function ManageCategoriesPage() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadCategories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setCategories(await categoryApi.getAll())
    } catch (requestError) {
      setError(requestError.message || 'Kategori tidak dapat dimuat.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    categoryApi.getAll()
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Kategori tidak dapat dimuat.')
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

  const handleEdit = (category) => {
    setEditingId(category._id)
    setForm({
      namaKategori: category.namaKategori || '',
    })
    setNotice('')
    document.getElementById('category-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = { namaKategori: form.namaKategori.trim() }

    try {
      if (editingId) {
        await categoryApi.update(editingId, payload)
        setNotice('Kategori berhasil diperbarui.')
      } else {
        await categoryApi.create(payload)
        setNotice('Kategori berhasil ditambahkan.')
      }
      resetForm()
      await loadCategories()
    } catch (requestError) {
      setError(requestError.message || 'Kategori tidak dapat disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (category) => {
    if (!window.confirm(`Hapus kategori “${category.namaKategori}”? Tindakan ini tidak dapat dibatalkan.`)) return
    setError('')
    setNotice('')
    try {
      await categoryApi.remove(category._id)
      setNotice(`Kategori “${category.namaKategori}” berhasil dihapus.`)
      await loadCategories()
    } catch (requestError) {
      setError(requestError.message || 'Kategori tidak dapat dihapus.')
    }
  }

  if (user?.role !== 'admin') {
    return <div className="state error">Halaman ini hanya dapat diakses oleh admin.</div>
  }

  return (
    <section className="manage-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Area privat · Administrator</span>
          <h1>Kelola kategori</h1>
        </div>
        <span className="count-badge">{categories.length} kategori</span>
      </div>

      <div className="manage-intro">
        <p>Tambah, ubah, dan hapus kategori usaha.</p>
        <Link className="back-link" to="/categories">Lihat kategori publik →</Link>
      </div>

      <form className="form-card manage-form" id="category-form" onSubmit={handleSubmit}>
        <div className="manage-form-heading">
          <div>
            <span className="eyebrow">{editingId ? 'Perbarui data' : 'Data baru'}</span>
            <h2>{editingId ? 'Edit kategori' : 'Tambah kategori'}</h2>
          </div>
          {editingId && <button className="button secondary" type="button" onClick={resetForm}>Batal edit</button>}
        </div>
        <div className="form-fields-grid">
          <label className="form-field">
            <span>Nama kategori</span>
            <input name="namaKategori" required maxLength="120" value={form.namaKategori} onChange={handleChange} />
          </label>
        </div>
        <button className="button primary form-submit" type="submit" disabled={saving}>
          {saving ? 'Menyimpan…' : editingId ? 'Simpan perubahan' : 'Tambah kategori'}
        </button>
      </form>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      <div className="manage-list-heading">
        <h2>Daftar kategori</h2>
        <button className="button secondary" type="button" onClick={loadCategories}>Muat ulang</button>
      </div>
      {loading ? <div className="state">Memuat kategori…</div> : categories.length === 0 ? (
        <div className="state">Belum ada kategori.</div>
      ) : (
        <div className="manage-list">
          {categories.map((category) => (
            <article className="manage-row" key={category._id}>
              <div className="manage-business-info">
                <span className="business-id">{category.kodeKategori}</span>
                <h3>{category.namaKategori}</h3>
              </div>
              <div className="manage-actions">
                <button className="button secondary" type="button" onClick={() => handleEdit(category)}>Edit</button>
                <button className="button danger" type="button" onClick={() => handleDelete(category)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}