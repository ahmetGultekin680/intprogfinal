'use client'

import { useEffect, useState } from 'react'

export default function StudentDashboard() {
  const [grades, setGrades] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [schedules, setSchedules] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const resG = await fetch('/api/grades')
        const dataG = await resG.json()
        if (dataG.success) setGrades(dataG.data || [])

        const resA = await fetch('/api/assignments')
        const dataA = await resA.json()
        if (dataA.success) setAssignments(dataA.data || [])

        const resS = await fetch('/api/schedules')
        const dataS = await resS.json()
        if (dataS.success) setSchedules(dataS.data || [])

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
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Öğrenci Akademik Portali</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Güncel ders programınız, sınav notlarınız ve ödev teslimleriniz.</p>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '30px', alignItems: 'start' }}>
          
          {/* Left Side: Grades Ledger & Active Assignments */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Grades */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📖 Akademik Not Durumu</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Ders</th>
                    <th style={{ padding: '12px' }}>Sınav Türü</th>
                    <th style={{ padding: '12px' }}>Puan</th>
                    <th style={{ padding: '12px' }}>Açıklama</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '12px', textAlign: 'center', color: 'var(--text-secondary)' }}>Henüz girilmiş bir notunuz bulunmuyor.</td>
                    </tr>
                  ) : (
                    grades.map((grade) => {
                      const val = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                      return (
                        <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '12px', fontWeight: 600 }}>{val.subject}</td>
                          <td style={{ padding: '12px' }}>{val.exam_type}</td>
                          <td style={{ padding: '12px', fontWeight: 800, color: '#10b981' }}>{val.score} / {val.max_score}</td>
                          <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{val.notes}</td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Assignments */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📅 Aktif Ödevler & Teslimler</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {assignments.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Aktif ödeviniz bulunmuyor.</p>
                ) : (
                  assignments.map((ass) => {
                    const val = typeof ass.value === 'string' ? JSON.parse(ass.value) : ass.value
                    return (
                      <div key={ass.id} style={{
                        padding: '16px',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <span className="badge badge-student" style={{ fontSize: '0.6rem', marginBottom: '6px' }}>{val.subject}</span>
                          <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{val.title}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{val.description}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 600 }}>Son Tarih:</p>
                          <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{val.due_date}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

          </div>

          {/* Right Side: Weekly Schedule & Announcements */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Schedule */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>⏰ Günlük Ders Programı</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {schedules.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Ders programı tanımlanmamış.</p>
                ) : (
                  schedules.map((sch) => {
                    const val = typeof sch.value === 'string' ? JSON.parse(sch.value) : sch.value
                    return (
                      <div key={sch.id} style={{
                        padding: '12px',
                        background: 'rgba(255,255,255,0.02)',
                        borderLeft: '4px solid var(--primary)',
                        borderRadius: '0 8px 8px 0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{val.subject}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sınıf: {val.room}</p>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                          <p style={{ fontWeight: 600 }}>{val.day}</p>
                          <p style={{ color: 'var(--text-secondary)' }}>{val.start_time} - {val.end_time}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* School board */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📢 Pano Duyuruları</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{val.content}</p>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  )
}
