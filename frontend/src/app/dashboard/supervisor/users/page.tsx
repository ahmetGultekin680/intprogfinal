'use client'

import { useEffect, useState } from 'react'

export default function SupervisorUsers() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Form State
  const [editingId, setEditingId] = useState<number | null>(null)
  const [role, setRole] = useState('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [extraField, setExtraField] = useState('') // e.g. class for students, branch for teachers
  
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      if (data.success) {
        setUsers(data.data || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const val: any = {
      name,
      email,
      phone,
      active: true
    }

    if (role === 'student') val.class = extraField || '10-A'
    if (role === 'teacher') val.branch = extraField || 'Genel'

    if (password) val.password = password

    try {
      let res
      if (editingId) {
        res = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingId, role, ...val })
        })
      } else {
        res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, ...val })
        })
      }
      
      const result = await res.json()
      if (result.success) {
        setSuccess(editingId ? 'Kullanıcı güncellendi.' : 'Yeni kullanıcı oluşturuldu.')
        resetForm()
        fetchUsers()
      } else {
        setError(result.error || 'İşlem başarısız.')
      }
    } catch (err: any) {
      setError(err.message || 'Sunucu bağlantı hatası.')
    }
  }

  const handleEdit = (user: any) => {
    const val = typeof user.value === 'string' ? JSON.parse(user.value) : user.value
    setEditingId(user.id)
    setRole(user.role)
    setName(val.name || '')
    setEmail(val.email || '')
    setPassword('') // leave blank unless changing
    setPhone(val.phone || '')
    setExtraField(val.class || val.branch || '')
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return
    setError('')
    setSuccess('')
    try {
      const res = await fetch('/api/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      const result = await res.json()
      if (result.success) {
        setSuccess('Kullanıcı başarıyla silindi.')
        fetchUsers()
      } else {
        setError(result.error || 'Silme hatası.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setEmail('')
    setPassword('')
    setPhone('')
    setExtraField('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Kullanıcı Yönetimi (CRUD)</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğrenci, öğretmen, veli ve supervisor hesapları oluşturup düzenleyebilirsiniz.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', alignItems: 'start' }}>
        {/* Form panel */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>
            {editingId ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Ekle'}
          </h3>

          {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
          {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>ROL</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="glass-input">
                <option value="student" style={{ background: '#121829' }}>Öğrenci</option>
                <option value="teacher" style={{ background: '#121829' }}>Öğretmen</option>
                <option value="parent" style={{ background: '#121829' }}>Veli</option>
                <option value="supervisor" style={{ background: '#121829' }}>Supervisor</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>AD SOYAD</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="glass-input" />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>E-POSTA</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="glass-input" />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>ŞİFRE</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={editingId ? 'Değiştirmek istemiyorsanız boş bırakın' : 'Şifre giriniz'}
                required={!editingId}
                className="glass-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>TELEFON</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="glass-input" />
            </div>

            {(role === 'student' || role === 'teacher') && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {role === 'student' ? 'SINIF (örn: 10-A)' : 'BRANŞ (örn: Matematik)'}
                </label>
                <input type="text" value={extraField} onChange={(e) => setExtraField(e.target.value)} className="glass-input" />
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <button type="submit" className="btn-primary" style={{ flexGrow: 1 }}>Kaydet</button>
              {editingId && <button type="button" onClick={resetForm} className="btn-secondary">İptal</button>}
            </div>
          </form>
        </div>

        {/* User list panel */}
        <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Mevcut Kullanıcı Listesi</h3>
          {loading ? (
            <p>Yükleniyor...</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ textAlign: 'left', padding: '12px' }}>ID</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>İsim / E-posta</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>Rol</th>
                  <th style={{ textAlign: 'center', padding: '12px' }}>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const val = typeof user.value === 'string' ? JSON.parse(user.value) : user.value
                  return (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px' }}>{user.id}</td>
                      <td style={{ padding: '12px' }}>
                        <p style={{ fontWeight: 600 }}>{val.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{val.email}</p>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge badge-${user.role}`}>{user.role}</span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button onClick={() => handleEdit(user)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', marginRight: '6px' }}>Düzenle</button>
                        <button onClick={() => handleDelete(user.id)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>Sil</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
