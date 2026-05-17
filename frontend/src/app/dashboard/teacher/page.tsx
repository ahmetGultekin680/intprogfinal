'use client'

import { useEffect, useState } from 'react'

export default function TeacherDashboard() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // New Grade Input Form
  const [studentId, setStudentId] = useState('')
  const [subject, setSubject] = useState('Matematik')
  const [examType, setExamType] = useState('Yazılı 1')
  const [score, setScore] = useState('')
  
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchData() {
      try {
        const resA = await fetch('/api/announcements')
        const dataA = await resA.json()
        if (dataA.success) setAnnouncements(dataA.data || [])

        const resG = await fetch('/api/grades')
        const dataG = await resG.json()
        if (dataG.success) setGrades(dataG.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleGradeSubmit = async (e: React.FormEvent) => {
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
          notes: 'Ders içi performans ve katılım'
        })
      })
      const result = await res.json()
      if (result.success) {
        setSuccess('Not başarıyla sisteme girildi.')
        setStudentId('')
        setScore('')
        // Refresh grades
        const resG = await fetch('/api/grades')
        const dataG = await resG.json()
        if (dataG.success) setGrades(dataG.data || [])
      } else {
        setError(result.error || 'Hata oluştu.')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Öğretmen Akademik Kontrol Paneli</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğrencilerin notlarını girebilir, duyuruları takip edebilir ve ödev atayabilirsiniz.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', alignItems: 'start' }}>
        
        {/* Left Column: Grade Entry Form & Announcements */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Add Grade Form */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Hızlı Not Girişi</h3>
            
            {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
            {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}

            <form onSubmit={handleGradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  ÖĞRENCİ ID
                </label>
                <input
                  type="number"
                  placeholder="Öğrenci numarası veya ID girin"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                  className="glass-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  DERS
                </label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="glass-input">
                  <option value="Matematik" style={{ background: '#121829' }}>Matematik</option>
                  <option value="Fizik" style={{ background: '#121829' }}>Fizik</option>
                  <option value="Kimya" style={{ background: '#121829' }}>Kimya</option>
                  <option value="Biyoloji" style={{ background: '#121829' }}>Biyoloji</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    SINAV TÜRÜ
                  </label>
                  <select value={examType} onChange={(e) => setExamType(e.target.value)} className="glass-input">
                    <option value="Yazılı 1" style={{ background: '#121829' }}>Yazılı 1</option>
                    <option value="Yazılı 2" style={{ background: '#121829' }}>Yazılı 2</option>
                    <option value="Sözlü" style={{ background: '#121829' }}>Sözlü</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    NOT (0-100)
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

              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Notu Kaydet
              </button>
            </form>
          </div>

          {/* Announcements Card */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>📢 Güncel Duyurular</h3>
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

        {/* Right Column: Grades ledger */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Not Defteri Kayıtları</h3>
          {loading ? (
            <p>Yükleniyor...</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>Öğrenci ID</th>
                  <th style={{ padding: '12px' }}>Ders</th>
                  <th style={{ padding: '12px' }}>Sınav Türü</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Puan</th>
                  <th style={{ padding: '12px' }}>Tarih</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((grade) => {
                  const val = typeof grade.value === 'string' ? JSON.parse(grade.value) : grade.value
                  return (
                    <tr key={grade.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px' }}>ID: {val.student_id}</td>
                      <td style={{ padding: '12px' }}>{val.subject}</td>
                      <td style={{ padding: '12px' }}>{val.exam_type}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontWeight: 800, color: 'var(--primary)' }}>
                        {val.score} / {val.max_score}
                      </td>
                      <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {new Date(grade.date).toLocaleDateString('tr-TR')}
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
