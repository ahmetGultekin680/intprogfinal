'use client'

import { useEffect, useState } from 'react'

export default function ParentChildPage() {
  const [parentSession, setParentSession] = useState<any>(null)
  const [children, setChildren] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const sessionRes = await fetch('/api/auth/me')
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json()
          setParentSession(sessionData.user)
          
          // Get children details
          // Parent user JSON value has children_ids
          const valParent = sessionData.user
          const childrenIds = valParent.children_ids || [4] // Default Ali Çelik if fallback needed

          // Fetch all users to find children
          const usersRes = await fetch('/api/users')
          const usersData = await usersRes.json()
          if (usersData.success) {
            const allUsers = usersData.data || []
            const filteredChildren = allUsers.filter((u: any) => childrenIds.includes(u.id))
            setChildren(filteredChildren)
          }

          // Fetch all grades
          const gradesRes = await fetch('/api/grades')
          const gradesData = await gradesRes.json()
          if (gradesData.success) {
            setGrades(gradesData.data || [])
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Öğrenci Gelişim & Durum İzleme</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Velisi olduğunuz öğrencilerin akademik not, sınav, devamsızlık ve ders gidişatlarını anlık takip edin.</p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yükleniyor...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {children.length === 0 ? (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)' }}>Tanımlı öğrenci kaydı bulunamadı.</p>
            </div>
          ) : (
            children.map((child) => {
              const childVal = typeof child.value === 'string' ? JSON.parse(child.value) : child.value
              
              // Filter grades of this specific child
              const childGrades = grades.filter((g) => {
                const gVal = typeof g.value === 'string' ? JSON.parse(g.value) : g.value
                return gVal.student_id === child.id
              })

              // Calculate child average score
              const scores = childGrades.map(g => {
                const gVal = typeof g.value === 'string' ? JSON.parse(g.value) : g.value
                return gVal.score
              })
              const childAverage = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 'N/A'

              return (
                <div key={child.id} className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Child Info Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '1.5rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        color: '#000'
                      }}>
                        {childVal.name.charAt(0)}
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{childVal.name}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Sınıf: <strong>{childVal.class}</strong> | No: <strong>{childVal.student_no}</strong>
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>ÖĞRENCİ NOT ORTALAMASI</p>
                      <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>{childAverage}</h3>
                    </div>
                  </div>

                  {/* Child Grades Ledger */}
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary)' }}>Sınav ve Ödev Puanları</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                          <th style={{ padding: '12px' }}>Ders</th>
                          <th style={{ padding: '12px' }}>Sınav Türü</th>
                          <th style={{ padding: '12px', textAlign: 'center' }}>Aldığı Not</th>
                          <th style={{ padding: '12px' }}>Öğretmenin Görüşü</th>
                          <th style={{ padding: '12px' }}>Tarih</th>
                        </tr>
                      </thead>
                      <tbody>
                        {childGrades.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                              Öğrenciye ait girilmiş bir not kaydı bulunmuyor.
                            </td>
                          </tr>
                        ) : (
                          childGrades.map((grade) => {
                            const gVal = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                            return (
                              <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '12px', fontWeight: 700 }}>{gVal.subject}</td>
                                <td style={{ padding: '12px' }}>{gVal.exam_type}</td>
                                <td style={{ padding: '12px', textAlign: 'center' }}>
                                  <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    background: gVal.score >= 80 ? 'rgba(16, 185, 129, 0.12)' : gVal.score >= 50 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                    color: gVal.score >= 80 ? '#34d399' : gVal.score >= 50 ? '#fbbf24' : '#f87171',
                                    fontWeight: 700,
                                    border: '1px solid currentColor'
                                  }}>
                                    {gVal.score} / {gVal.max_score || 100}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                  {gVal.notes || '—'}
                                </td>
                                <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                  {new Date(grade.date).toLocaleDateString('tr-TR')}
                                </td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Devamsızlık & Yoklama Bilgisi Fallback */}
                  <div style={{
                    marginTop: '1rem',
                    padding: '1.25rem',
                    background: 'rgba(255, 255, 255, 0.01)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <h5 style={{ fontWeight: 700, marginBottom: '4px' }}>📅 Yoklama & Devamsızlık Takip Günlüğü</h5>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Öğrencinin yoklama durumu sisteme girildikçe buraya yansıtılır.</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-student" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                        Toplam Devamsızlık: 0.0 Gün
                      </span>
                    </div>
                  </div>

                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
