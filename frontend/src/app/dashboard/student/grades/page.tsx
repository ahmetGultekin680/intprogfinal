'use client'

import { useEffect, useState } from 'react'

export default function StudentGradesPage() {
  const [grades, setGrades] = useState<any[]>([])
  const [studentSession, setStudentSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch session
        const sessionRes = await fetch('/api/auth/me')
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json()
          setStudentSession(sessionData.user)
          
          // Fetch grades
          const res = await fetch('/api/grades')
          const data = await res.json()
          if (data.success) {
            // Filter grades belonging to this student ID
            const allGrades = data.data || []
            const filtered = allGrades.filter((g: any) => {
              const val = typeof g.value === 'string' ? JSON.parse(g.value) : g.value
              return val.student_id === sessionData.user.id
            })
            setGrades(filtered)
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Calculate average score
  const scores = grades.map(g => {
    const val = typeof g.value === 'string' ? JSON.parse(g.value) : g.value
    return val.score
  })
  const average = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 'N/A'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Akademik Karne & Sınav Sonuçlarım</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğretmenleriniz tarafından girilen sınav ve ders içi performans notlarınızı inceleyin.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>DERS BAŞARI ORTALAMASI</p>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginTop: '8px' }}>{average}</h2>
          <div className="bg-glow-orb" style={{ width: '80px', height: '80px', bottom: '-20px', right: '-20px', background: 'var(--primary)' }}></div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>ALINAN TOPLAM DEĞERLENDİRME</p>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#f59e0b', marginTop: '8px' }}>{grades.length} Adet</h2>
          <div className="bg-glow-orb" style={{ width: '80px', height: '80px', bottom: '-20px', right: '-20px', background: '#f59e0b' }}></div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>DURUM</p>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#10b981', marginTop: '12px' }}>
            {scores.length > 0 && parseFloat(average) >= 50 ? 'Başarılı 🎉' : scores.length > 0 ? 'Geliştirilmeli ⚠️' : 'Kayıt Yok'}
          </h2>
          <div className="bg-glow-orb" style={{ width: '80px', height: '80px', bottom: '-20px', right: '-20px', background: '#10b981' }}></div>
        </div>
      </div>

      {/* Grades Breakdown Ledger */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Ders Bazlı Not Dağılımı</h3>
        
        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Yükleniyor...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                <th style={{ padding: '14px 12px' }}>Ders</th>
                <th style={{ padding: '14px 12px' }}>Sınav / Değerlendirme Türü</th>
                <th style={{ padding: '14px 12px', textAlign: 'center' }}>Aldığım Not</th>
                <th style={{ padding: '14px 12px' }}>Öğretmen Görüşü / Notu</th>
                <th style={{ padding: '14px 12px' }}>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {grades.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Henüz girilmiş bir sınav notunuz bulunmamaktadır.
                  </td>
                </tr>
              ) : (
                grades.map((grade) => {
                  const val = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                  return (
                    <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '14px 12px', fontWeight: 700 }}>{val.subject}</td>
                      <td style={{ padding: '14px 12px' }}>{val.exam_type}</td>
                      <td style={{ padding: '14px 12px', textAlign: 'center' }}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: val.score >= 80 ? 'rgba(16, 185, 129, 0.15)' : val.score >= 50 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: val.score >= 80 ? '#34d399' : val.score >= 50 ? '#fbbf24' : '#f87171',
                          fontWeight: 800,
                          border: '1px solid currentColor',
                          display: 'inline-block'
                        }}>
                          {val.score} / {val.max_score || 100}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.85rem' }}>
                        {val.notes || '—'}
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {new Date(grade.date).toLocaleDateString('tr-TR')}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
