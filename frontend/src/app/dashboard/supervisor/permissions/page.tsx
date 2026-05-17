'use client'

import { useEffect, useState } from 'react'

export default function SupervisorPermissions() {
  const [permId, setPermId] = useState<number | null>(null)
  const [allowedRoles, setAllowedRoles] = useState<string[]>([])
  const [maxSizeMb, setMaxSizeMb] = useState(10)
  const [allowedTypes, setAllowedTypes] = useState<string[]>([])

  const [loading, setLoading] = useState(true)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const fetchPermissions = async () => {
    try {
      const res = await fetch('/api/permissions')
      const data = await res.json()
      if (data.success && data.data && data.data.length > 0) {
        const item = data.data[0]
        const val = typeof item.value === 'string' ? JSON.parse(item.value) : item.value
        setPermId(item.id)
        setAllowedRoles(val.allowed_roles || [])
        setMaxSizeMb(val.max_size_mb || 10)
        setAllowedTypes(val.allowed_types || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPermissions()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/permissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: permId,
          allowed_roles: allowedRoles,
          max_size_mb: maxSizeMb,
          allowed_types: allowedTypes
        })
      })
      const result = await res.json()
      if (result.success) {
        setSuccess('Kısıtlama izinleri başarıyla güncellendi.')
        fetchPermissions()
      } else {
        setError(result.error || 'Güncelleme hatası.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleRoleToggle = (role: string) => {
    if (allowedRoles.includes(role)) {
      setAllowedRoles(allowedRoles.filter(r => r !== role))
    } else {
      setAllowedRoles([...allowedRoles, role])
    }
  }

  const handleTypeToggle = (type: string) => {
    if (allowedTypes.includes(type)) {
      setAllowedTypes(allowedTypes.filter(t => t !== type))
    } else {
      setAllowedTypes([...allowedTypes, type])
    }
  }

  if (loading) return <p>Yükleniyor...</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Dosya Yükleme Kısıtlamaları</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Farklı kullanıcı rolleri için dosya boyutunu, türlerini ve genel erişim izinlerini kısıtlayabilirsiniz.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '700px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>İzinleri Yapılandır</h3>

        {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
        {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              DOSYA YÜKLEYEBİLECEK ROLLER
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {['supervisor', 'teacher', 'student', 'parent'].map(role => (
                <label key={role} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}>
                  <input
                    type="checkbox"
                    checked={allowedRoles.includes(role)}
                    onChange={() => handleRoleToggle(role)}
                  />
                  <span>{role.toUpperCase()}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              MAKSİMUM DOSYA BOYUTU (MB)
            </label>
            <input
              type="number"
              value={maxSizeMb}
              onChange={(e) => setMaxSizeMb(parseInt(e.target.value))}
              required
              min={1}
              max={100}
              className="glass-input"
              style={{ maxWidth: '200px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              İZİN VERİLEN DOSYA TÜRLERİ
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['pdf', 'doc', 'docx', 'txt', 'png', 'jpg', 'xlsx', 'zip'].map(ext => (
                <label key={ext} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}>
                  <input
                    type="checkbox"
                    checked={allowedTypes.includes(ext)}
                    onChange={() => handleTypeToggle(ext)}
                  />
                  <span>.{ext}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: 'fit-content', marginTop: '1rem' }}>
            Ayarları Kaydet
          </button>
        </form>
      </div>
    </div>
  )
}
