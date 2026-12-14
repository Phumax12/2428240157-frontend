import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const initialValues = {
  nama: '',
  email: '',
  password: '',
  konfirmasiPassword: '',
  setuju: false,
}

function validate(values) {
  const errors = {}
  if (!values.nama.trim()) errors.nama = 'Nama wajib diisi.'
  else if (values.nama.trim().length < 2) errors.nama = 'Nama minimal 2 karakter.'

  if (!values.email.trim()) errors.email = 'Email wajib diisi.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Masukkan alamat email yang valid.'
  }

  if (!values.password) errors.password = 'Kata sandi wajib diisi.'
  else if (values.password.length < 8) errors.password = 'Kata sandi minimal 8 karakter.'
  else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(values.password)) {
    errors.password = 'Gunakan setidaknya satu huruf dan satu angka.'
  }

  if (!values.konfirmasiPassword) errors.konfirmasiPassword = 'Konfirmasi kata sandi wajib diisi.'
  else if (values.konfirmasiPassword !== values.password) {
    errors.konfirmasiPassword = 'Konfirmasi kata sandi belum cocok.'
  }

  if (!values.setuju) errors.setuju = 'Persetujuan wajib dicentang.'
  return errors
}

export default function RegisterPage() {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { acceptSession } = useAuth()
  const navigate = useNavigate()
  const errors = validate(values)

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setError('')
  }

  const handleBlur = (event) => {
    setTouched((current) => ({ ...current, [event.target.name]: true }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setTouched(Object.fromEntries(Object.keys(values).map((field) => [field, true])))
    if (Object.keys(errors).length > 0) return
    setLoading(true)
    setError('')
    try {
      const session = await authApi.register({
        nama: values.nama.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      acceptSession(session)
      navigate('/manage-businesses', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Pendaftaran gagal. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const fieldError = (name) => touched[name] && errors[name]

  return (
    <section className="form-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Akun baru</span>
          <h1>Form register</h1>
        </div>
      </div>

      <div className="form-layout">
        <form className="form-card" noValidate onSubmit={handleSubmit}>
          <p className="form-intro">Lengkapi informasi berikut untuk membuat akun.</p>
          <label className="form-field">
            <span>Nama lengkap</span>
            <input name="nama" value={values.nama} onChange={handleChange} onBlur={handleBlur} autoComplete="name" aria-invalid={Boolean(fieldError('nama'))} aria-describedby={fieldError('nama') ? 'register-nama-error' : undefined} />
            {fieldError('nama') && <small className="field-error" id="register-nama-error">{errors.nama}</small>}
          </label>
          <label className="form-field">
            <span>Email</span>
            <input name="email" type="email" value={values.email} onChange={handleChange} onBlur={handleBlur} autoComplete="email" aria-invalid={Boolean(fieldError('email'))} aria-describedby={fieldError('email') ? 'register-email-error' : undefined} />
            {fieldError('email') && <small className="field-error" id="register-email-error">{errors.email}</small>}
          </label>
          <label className="form-field">
            <span>Kata sandi</span>
            <input name="password" type="password" value={values.password} onChange={handleChange} onBlur={handleBlur} autoComplete="new-password" aria-invalid={Boolean(fieldError('password'))} aria-describedby={fieldError('password') ? 'register-password-error' : 'password-hint'} />
            <small id="password-hint" className="field-hint">Minimal 8 karakter, berisi huruf dan angka.</small>
            {fieldError('password') && <small className="field-error" id="register-password-error">{errors.password}</small>}
          </label>
          <label className="form-field">
            <span>Konfirmasi kata sandi</span>
            <input name="konfirmasiPassword" type="password" value={values.konfirmasiPassword} onChange={handleChange} onBlur={handleBlur} autoComplete="new-password" aria-invalid={Boolean(fieldError('konfirmasiPassword'))} aria-describedby={fieldError('konfirmasiPassword') ? 'register-confirm-error' : undefined} />
            {fieldError('konfirmasiPassword') && <small className="field-error" id="register-confirm-error">{errors.konfirmasiPassword}</small>}
          </label>
          <label className="checkbox-field">
            <input name="setuju" type="checkbox" checked={values.setuju} onChange={handleChange} onBlur={handleBlur} aria-invalid={Boolean(fieldError('setuju'))} />
            <span>Saya menyetujui syarat dan ketentuan.</span>
          </label>
          {fieldError('setuju') && <small className="field-error">{errors.setuju}</small>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary form-submit" type="submit" disabled={loading}>{loading ? 'Mendaftarkan…' : 'Buat akun'}</button>
          <p className="form-note">Sudah punya akun? <Link to="/login">Login</Link></p>
        </form>
        <aside className="form-aside">
          <span className="form-aside-icon" aria-hidden="true">✓</span>
          <h2>Daftar dengan aman</h2>
          <p>Form memeriksa format email, kekuatan kata sandi, kecocokan konfirmasi, dan persetujuan sebelum dinyatakan valid.</p>
        </aside>
      </div>
    </section>
  )
}