'use client'

import { useEffect, useState } from 'react'

export default function TeacherGradesPage() {
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [studentId, setStudentId] = useState('')
  const [subject, setSubject] = useState('Matematik')
  const [examType, setExamType] = useState('Yazılı 1')
  const [score, setScore] = useState('')
  const [notes, setNotes] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchGrades() {
      try {
        const res = await fetch('/api/grades')
        const data = await res.json()
        if (data.success) {
          setGrades(data.data || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchGrades()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: parseInt(studentId),
          subject,
          exam_type: examType,
          score: parseInt(score),
          max_score: 100,
          notes: notes || 'Ders katılımı ve performans'
        })
      })
      const result = await res.json()
      if (result.success) {
        setSuccess('Not başarıyla kaydedildi.')
        setStudentId('')
        setScore('')
        setNotes('')
        // Refresh
        const refreshRes = await fetch('/api/grades')
        const refreshData = await refreshRes.json()
        if (refreshData.success) setGrades(refreshData.data || [])
      } else {
        setError(result.error || 'Hata oluştu.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu not kaydını silmek istediğinize emin misiniz?')) return

    try {
      const res = await fetch(`/api/grades?id=${id}`, { method: 'DELETE' })
      const result = await res.json()
      if (result.success) {
        setSuccess('Not başarıyla silindi.')
        setGrades(grades.filter((g) => g.id !== id))
      } else {
        setError(result.error || 'Silinemedi.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Not Defteri Yönetimi (CRUD)</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğrencilerin sınav, sözlü ve ödev puanlarını detaylı olarak yönetin.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', alignItems: 'start' }}>
        
        {/* Left Column: Grade CRUD Form */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary)' }}>Yeni Not Girişi</h3>
          
          {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
          {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                ÖĞRENCİ ID
              </label>
              <input
                type="number"
                placeholder="Örn: 4"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="glass-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                DERS
              </label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="glass-input">
                <option value="Matematik" style={{ background: '#121829' }}>Matematik</option>
                <option value="Fizik" style={{ background: '#121829' }}>Fizik</option>
                <option value="Kimya" style={{ background: '#121829' }}>Kimya</option>
                <option value="Biyoloji" style={{ background: '#121829' }}>Biyoloji</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  SINAV TÜRÜ
                </label>
                <select value={examType} onChange={(e) => setExamType(e.target.value)} className="glass-input">
                  <option value="Yazılı 1" style={{ background: '#121829' }}>Yazılı 1</option>
                  <option value="Yazılı 2" style={{ background: '#121829' }}>Yazılı 2</option>
                  <option value="Sözlü" style={{ background: '#121829' }}>Sözlü</option>
                  <option value="Ödev Notu" style={{ background: '#121829' }}>Ödev Notu</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  PUAN
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  required
                  className="glass-input"
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                ÖĞRETMEN NOTLARI
              </label>
              <textarea
                placeholder="Öğrenciye özel geribildirim yazın..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="glass-input"
                style={{ resize: 'none', fontFamily: 'inherit', padding: '12px' }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.95rem' }}>
              Not Defterine Kaydet
            </button>
          </form>
        </div>

        {/* Right Column: Grades Ledger Table */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Mevcut Sınav ve Performans Kayıtları</h3>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Yükleniyor...</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                    <th style={{ padding: '14px 12px' }}>Öğrenci ID</th>
                    <th style={{ padding: '14px 12px' }}>Ders</th>
                    <th style={{ padding: '14px 12px' }}>Değerlendirme</th>
                    <th style={{ padding: '14px 12px', textAlign: 'center' }}>Puan</th>
                    <th style={{ padding: '14px 12px' }}>Notlar</th>
                    <th style={{ padding: '14px 12px', textAlign: 'right' }}>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        Kayıtlı not bulunmamaktadır.
                      </td>
                    </tr>
                  ) : (
                    grades.map((grade) => {
                      const val = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                      return (
                        <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '14px 12px', fontWeight: 600 }}>Öğrenci #{val.student_id}</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span className="badge badge-teacher" style={{ fontSize: '0.75rem' }}>{val.subject}</span>
                          </td>
                          <td style={{ padding: '14px 12px' }}>{val.exam_type}</td>
                          <td style={{ padding: '14px 12px', textAlign: 'center', fontWeight: 800, color: 'var(--primary)', fontSize: '1rem' }}>
                            {val.score} / {val.max_score || 100}
                          </td>
                          <td style={{ padding: '14px 12px', color: 'var(--text-secondary)', fontSize: '0.8rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={val.notes}>
                            {val.notes || '-'}
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                            <button
                              onClick={() => handleDelete(grade.id)}
                              style={{
                                background: 'rgba(239, 68, 68, 0.15)',
                                color: '#f87171',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontWeight: 600
                              }}
                            >
                              Sil
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
