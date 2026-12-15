import { useState } from 'react'

const initialValues = {
  nama: '',
  email: '',
  telepon: '',
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
}

const fieldLabels = {
  nama: 'Nama lengkap',
  email: 'Email',
  telepon: 'Nomor telepon',
  'alamat.jalan': 'Alamat jalan',
  'alamat.kota': 'Kota',
  'alamat.provinsi': 'Provinsi',
  'alamat.kodePos': 'Kode pos',
}

function updateNestedValue(current, path, value) {
  const [key, ...remainingPath] = path.split('.')
  if (remainingPath.length === 0) return { ...current, [key]: value }
  return {
    ...current,
    [key]: updateNestedValue(current[key], remainingPath.join('.'), value),
  }
}

function getNestedValue(values, path) {
  return path.split('.').reduce((value, key) => value?.[key], values)
}

function validate(values) {
  const errors = {}
  Object.keys(fieldLabels).forEach((path) => {
    if (!String(getNestedValue(values, path) || '').trim()) errors[path] = `${fieldLabels[path]} wajib diisi.`
  })

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Masukkan alamat email yang valid.'
  }
  if (values.telepon && !/^\+?[0-9][0-9\s-]{8,14}$/.test(values.telepon.trim())) {
    errors.telepon = 'Masukkan nomor telepon yang valid (9–15 angka).'
  }
  if (values.alamat.kodePos && !/^\d{5}$/.test(values.alamat.kodePos.trim())) {
    errors['alamat.kodePos'] = 'Kode pos harus terdiri dari 5 angka.'
  }
  return errors
}

export default function DataFormPage() {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submittedData, setSubmittedData] = useState(null)
  const errors = validate(values)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => updateNestedValue(current, name, value))
    setSubmittedData(null)
  }

  const handleBlur = (event) => {
    setTouched((current) => ({ ...current, [event.target.name]: true }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched(Object.fromEntries(Object.keys(fieldLabels).map((field) => [field, true])))
    if (Object.keys(errors).length > 0) return
    setSubmittedData(values)
  }

  const previewValues = submittedData || values
  const previewGroups = [
    {
      title: 'Informasi kontak',
      fields: [
        ['nama', fieldLabels.nama],
        ['email', fieldLabels.email],
        ['telepon', fieldLabels.telepon],
      ],
    },
    {
      title: 'Alamat',
      fields: [
        ['alamat.jalan', fieldLabels['alamat.jalan']],
        ['alamat.kota', fieldLabels['alamat.kota']],
        ['alamat.provinsi', fieldLabels['alamat.provinsi']],
        ['alamat.kodePos', fieldLabels['alamat.kodePos']],
      ],
    },
  ]

  const renderField = (name, label, options = {}) => {
    const error = touched[name] && errors[name]
    const errorId = `data-${name.replace('.', '-')}-error`
    return (
      <label className="form-field" key={name}>
        <span>{label}</span>
        <input
          name={name}
          type={options.type || 'text'}
          value={getNestedValue(values, name)}
          onChange={handleChange}
          onBlur={handleBlur}
          autoComplete={options.autoComplete}
          inputMode={options.inputMode}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        {error && <small className="field-error" id={errorId}>{errors[name]}</small>}
      </label>
    )
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Profil pengguna</span>
          <h1>Form data diri</h1>
        </div>
      </div>

      <div className="form-layout data-form-layout">
        <form className="form-card" noValidate onSubmit={handleSubmit}>
          <p className="form-intro">Isi data pribadi dan alamat dengan lengkap.</p>
          <div className="form-fields-grid">
            {renderField('nama', 'Nama lengkap', { autoComplete: 'name' })}
            {renderField('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {renderField('telepon', 'Nomor telepon', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
          </div>
          <fieldset className="address-fieldset">
            <legend>Alamat</legend>
            <div className="form-fields-grid">
              {renderField('alamat.jalan', 'Jalan / nomor rumah', { autoComplete: 'street-address' })}
              {renderField('alamat.kota', 'Kota', { autoComplete: 'address-level2' })}
              {renderField('alamat.provinsi', 'Provinsi', { autoComplete: 'address-level1' })}
              {renderField('alamat.kodePos', 'Kode pos', { autoComplete: 'postal-code', inputMode: 'numeric' })}
            </div>
          </fieldset>
          <button className="button primary form-submit" type="submit">Validasi dan tampilkan data</button>
          {submittedData && <p className="form-success" role="status">Data valid dan siap ditinjau.</p>}
        </form>

        <aside className="data-preview">
          <div className="preview-heading">
            <div><span className="eyebrow">Ringkasan</span><h2>Pratinjau data</h2></div>
            <span className="preview-status" data-state={submittedData ? 'valid' : 'draft'}>
              {submittedData ? 'Valid' : 'Draf'}
            </span>
          </div>
          <div className="preview-content" aria-live="polite">
            {previewGroups.map((group) => (
              <section className="preview-group" key={group.title}>
                <h3>{group.title}</h3>
                <dl className="preview-fields">
                  {group.fields.map(([path, label]) => {
                    const value = getNestedValue(previewValues, path)
                    return (
                      <div className={`preview-field${value ? '' : ' is-empty'}`} key={path}>
                        <dt>{label}</dt>
                        <dd>{value || 'Belum diisi'}</dd>
                      </div>
                    )
                  })}
                </dl>
              </section>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}