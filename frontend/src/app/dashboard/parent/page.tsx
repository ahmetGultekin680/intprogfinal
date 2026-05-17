'use client'

import { useEffect, useState } from 'react'

export default function ParentDashboard() {
  const [childGrades, setChildGrades] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const resG = await fetch('/api/grades')
        const dataG = await resG.json()
        if (dataG.success) setChildGrades(dataG.data || [])

        const resA = await fetch('/api/attendance')
        const dataA = await resA.json()
        if (dataA.success) setAttendance(dataA.data || [])

        const resAnn = await fetch('/api/announcements')
        const dataAnn = await resAnn.json()
        if (dataAnn.success) setAnnouncements(dataAnn.data || [])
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
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Veli Bilgilendirme Portali</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğrencinizin akademik gelişimini, notlarını ve günlük yoklama durumunu takip edebilirsiniz.</p>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '30px', alignItems: 'start' }}>
          
          {/* Left Column: Student Grades & Attendance */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Child Grades */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>👼 Öğrenci Not Durumu</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Öğrenci Numarası</th>
                    <th style={{ padding: '12px' }}>Ders</th>
                    <th style={{ padding: '12px' }}>Sınav</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Not</th>
                  </tr>
                </thead>
                <tbody>
                  {childGrades.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '12px', textAlign: 'center', color: 'var(--text-secondary)' }}>Henüz girilmiş bir akademik not bulunmuyor.</td>
                    </tr>
                  ) : (
                    childGrades.map((grade) => {
                      const val = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                      return (
                        <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '12px' }}>Öğrenci ID: {val.student_id}</td>
                          <td style={{ padding: '12px', fontWeight: 600 }}>{val.subject}</td>
                          <td style={{ padding: '12px' }}>{val.exam_type}</td>
                          <td style={{ padding: '12px', textAlign: 'center', fontWeight: 800, color: 'var(--primary)' }}>
                            {val.score} / {val.max_score}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Attendance Track */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📅 Yoklama & Devamsızlık Takibi</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {attendance.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)' }}>Yoklama kaydı bulunmuyor.</p>
                ) : (
                  attendance.map((att) => {
                    const val = typeof att.value === 'string' ? JSON.parse(att.value) : att.value
                    return (
                      <div key={att.id} style={{
                        padding: '14px',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>Öğrenci ID: {val.student_id} ({val.class || '10-A'})</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ders: {val.subject}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className="badge badge-student" style={{
                            background: val.status === 'present' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: val.status === 'present' ? '#34d399' : '#f87171'
                          }}>
                            {val.status === 'present' ? 'DERSTE' : 'DEVAMSIZ'}
                          </span>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{val.att_date}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

          </div>

          {/* Right Column: School Announcements */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📢 Kurumsal Duyurular</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {announcements.map((ann) => {
                const val = typeof ann.value === 'string' ? JSON.parse(ann.value) : ann.value
                return (
                  <div key={ann.id} style={{
                    padding: '12px',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px'
                  }}>
                    <h5 style={{ fontWeight: 700 }}>{val.title}</h5>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '6px' }}>{val.content}</p>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
