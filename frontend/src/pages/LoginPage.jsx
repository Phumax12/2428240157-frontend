import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { acceptSession } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const session = await authApi.login(values)
      acceptSession(session)
      navigate(location.state?.from?.pathname || '/manage-businesses', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Tidak dapat login. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <div><span className="eyebrow">Selamat datang kembali</span><h1>Login</h1></div>
      </div>
      <div className="form-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <p className="form-intro">Masuk untuk mengelola data usaha.</p>
          <label className="form-field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required value={values.email} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Kata sandi</span>
            <input name="password" type="password" autoComplete="current-password" required value={values.password} onChange={handleChange} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary form-submit" type="submit" disabled={loading}>
            {loading ? 'Memeriksa…' : 'Masuk'}
          </button>
          <p className="form-note">Belum punya akun? <Link to="/register">Daftar</Link></p>
        </form>
        <aside className="form-aside">
          <span className="form-aside-icon" aria-hidden="true">↗</span>
          <h2>Kelola dengan aman</h2>
          <p>API memverifikasi token dan hak akses untuk setiap operasi, bukan hanya menyembunyikan tombol di halaman.</p>
        </aside>
      </div>
    </section>
  )
}
