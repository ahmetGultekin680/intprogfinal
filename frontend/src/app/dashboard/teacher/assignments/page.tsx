'use client'

import { useEffect, useState } from 'react'

export default function TeacherAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Assignment form state
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('Matematik')
  const [targetClass, setTargetClass] = useState('10-A')
  const [dueDate, setDueDate] = useState('')
  const [description, setDescription] = useState('')
  
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchAssignments() {
      try {
        const res = await fetch('/api/assignments')
        const data = await res.json()
        if (data.success) {
          setAssignments(data.data || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAssignments()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subject,
          class: targetClass,
          due_date: dueDate,
          description,
          status: 'active'
        })
      })
      const result = await res.json()
      if (result.success) {
        setSuccess('Ödev başarıyla oluşturuldu ve öğrencilere atandı.')
        setTitle('')
        setDueDate('')
        setDescription('')
        // Refresh
        const refreshRes = await fetch('/api/assignments')
        const refreshData = await refreshRes.json()
        if (refreshData.success) setAssignments(refreshData.data || [])
      } else {
        setError(result.error || 'Ödev oluşturulamadı.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu ödevi silmek istediğinize emin misiniz?')) return

    try {
      const res = await fetch(`/api/assignments?id=${id}`, { method: 'DELETE' })
      const result = await res.json()
      if (result.success) {
        setSuccess('Ödev silindi.')
        setAssignments(assignments.filter((a) => a.id !== id))
      } else {
        setError(result.error || 'Silme işlemi gerçekleştirilemedi.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Ödev Yönetim Paneli (CRUD)</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğrencilere yeni ödevler atayın, teslim tarihlerini belirleyin ve mevcut ödevleri kontrol edin.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.2fr', gap: '30px', alignItems: 'start' }}>
        
        {/* Left Column: Form to create assignment */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary)' }}>Yeni Ödev Tanımla</h3>
          
          {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
          {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                ÖDEV BAŞLIĞI
              </label>
              <input
                type="text"
                placeholder="Örn: Türev ve İntegral Çözümleri"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="glass-input"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  DERS
                </label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="glass-input">
                  <option value="Matematik">Matematik</option>
                  <option value="Fizik">Fizik</option>
                  <option value="Kimya">Kimya</option>
                  <option value="Biyoloji">Biyoloji</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  HEDEF SINIF
                </label>
                <select value={targetClass} onChange={(e) => setTargetClass(e.target.value)} className="glass-input">
                  <option value="10-A">10-A</option>
                  <option value="10-B">10-B</option>
                  <option value="11-A">11-A</option>
                  <option value="11-B">11-B</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                TESLİM TARİHİ
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="glass-input"
                style={{ color: '#fff' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                ÖDEV AÇIKLAMASI
              </label>
              <textarea
                placeholder="Ödev detaylarını ve yapılacakları buraya yazın..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="glass-input"
                style={{ resize: 'none', fontFamily: 'inherit', padding: '12px' }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.95rem' }}>
              Ödevi Yayınla
            </button>
          </form>
        </div>

        {/* Right Column: Interactive Assignments List */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Aktif Ödevler</h3>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Yükleniyor...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {assignments.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                  Henüz tanımlanmış ödev bulunmuyor.
                </p>
              ) : (
                assignments.map((assignment) => {
                  const val = typeof assignment.value === 'string' ? JSON.parse(assignment.value) : assignment.value
                  return (
                    <div key={assignment.id} style={{
                      padding: '1.5rem',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '80%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{val.title}</h4>
                          <span className="badge badge-student" style={{ fontSize: '0.7rem' }}>Sınıf: {val.class}</span>
                          <span className="badge badge-teacher" style={{ fontSize: '0.7rem' }}>{val.subject}</span>
                        </div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>{val.description}</p>
                        <p style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600 }}>
                          ⏰ Son Teslim: {new Date(val.due_date).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(assignment.id)}
                        style={{
                          background: 'rgba(239, 68, 68, 0.15)',
                          color: '#f87171',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          padding: '8px 14px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: 600
                        }}
                      >
                        Sil
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
