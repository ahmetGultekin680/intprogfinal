'use client'

import { useEffect, useState } from 'react'

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [studentSession, setStudentSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Modal & Files Submission States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)
  const [studentFiles, setStudentFiles] = useState<any[]>([])
  const [selectedFileId, setSelectedFileId] = useState<string>('')
  const [submissions, setSubmissions] = useState<{ [key: number]: { filename: string; date: string } }>({})

  useEffect(() => {
    // Load submissions from localStorage
    const saved = localStorage.getItem('student_homework_submissions')
    if (saved) {
      try {
        setSubmissions(JSON.parse(saved))
      } catch (e) {
        console.error(e)
      }
    }

    async function fetchData() {
      try {
        const sessionRes = await fetch('/api/auth/me')
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json()
          setStudentSession(sessionData.user)
          
          // Get assignments
          const res = await fetch('/api/assignments')
          const data = await res.json()
          if (data.success) {
            const valUser = sessionData.user
            const studentClass = valUser.class || '10-A'
            const allAssignments = data.data || []
            const filtered = allAssignments.filter((a: any) => {
              const val = typeof a.value === 'string' ? JSON.parse(a.value) : a.value
              return val.class === studentClass || !val.class
            })
            setAssignments(filtered)
          }

          // Get files uploaded by this student
          const filesRes = await fetch('/api/files')
          const filesData = await filesRes.json()
          if (filesData.success) {
            const allFiles = filesData.data || []
            const userUploadedFiles = allFiles.filter((f: any) => {
              const val = typeof f.value === 'string' ? JSON.parse(f.value) : f.value
              return val.uploader_id === sessionData.user.id
            })
            setStudentFiles(userUploadedFiles)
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

  const handleOpenSubmissionModal = async (assignment: any) => {
    setSelectedAssignment(assignment)
    setIsModalOpen(true)
    setSelectedFileId('')
    
    // Refresh student files just in case
    try {
      const filesRes = await fetch('/api/files')
      const filesData = await filesRes.json()
      if (filesData.success && studentSession) {
        const allFiles = filesData.data || []
        const userUploadedFiles = allFiles.filter((f: any) => {
          const val = typeof f.value === 'string' ? JSON.parse(f.value) : f.value
          return val.uploader_id === studentSession.id
        })
        setStudentFiles(userUploadedFiles)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleHomeworkSubmit = async () => {
    if (!selectedFileId) {
      alert('Lütfen teslim etmek istediğiniz dosyayı seçin.')
      return
    }

    const chosenFile = studentFiles.find(f => f.id === parseInt(selectedFileId))
    if (!chosenFile) return

    const fileVal = typeof chosenFile.value === 'string' ? JSON.parse(chosenFile.value) : chosenFile.value
    const assignmentVal = typeof selectedAssignment.value === 'string' ? JSON.parse(selectedAssignment.value) : selectedAssignment.value

    try {
      // Log submission to the system audit via Audit logs API
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SUBMIT_HOMEWORK',
          entity: 'assignments',
          entity_id: selectedAssignment.id,
          result: 'success',
          details: `Ödev: ${assignmentVal.title}, Teslim Edilen Dosya: ${fileVal.filename}`
        })
      })

      // Save submission state locally
      const updatedSubmissions = {
        ...submissions,
        [selectedAssignment.id]: {
          filename: fileVal.filename,
          date: new Date().toLocaleDateString('tr-TR')
        }
      }
      setSubmissions(updatedSubmissions)
      localStorage.setItem('student_homework_submissions', JSON.stringify(updatedSubmissions))

      setIsModalOpen(false)
      alert(`"${assignmentVal.title}" ödeviniz "${fileVal.filename}" dosyası ile başarıyla teslim edildi!`)
    } catch (err) {
      console.error(err)
      alert('Ödev teslim edilirken bir hata oluştu.')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Ödev Takvimim ve Teslimler</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Öğretmenleriniz tarafından sınıfınıza atanan tüm güncel ödevleri ve teslim tarihlerini takip edin.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Sınıfıma Ait Aktif Ödevler</h3>
        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Yükleniyor...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {assignments.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                Harika! Şu an için teslim etmeniz gereken bir ödev bulunmamaktadır.
              </p>
            ) : (
              assignments.map((assignment) => {
                const val = typeof assignment.value === 'string' ? JSON.parse(assignment.value) : assignment.value
                const isOverdue = new Date(val.due_date) < new Date()
                const isSubmitted = submissions[assignment.id]

                return (
                  <div key={assignment.id} style={{
                    padding: '1.5rem',
                    background: isSubmitted ? 'rgba(16, 185, 129, 0.02)' : 'rgba(255,255,255,0.01)',
                    border: isSubmitted ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-color)',
                    borderRadius: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '75%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{val.title}</h4>
                        <span className="badge badge-teacher" style={{ fontSize: '0.7rem' }}>{val.subject}</span>
                        {isSubmitted && (
                          <span className="badge badge-student" style={{ background: '#10b981', color: '#000', fontSize: '0.7rem', fontWeight: 800 }}>
                            ✓ Teslim Edildi
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{val.description}</p>
                      
                      {isSubmitted ? (
                        <p style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>
                          📂 Gönderilen Dosya: {isSubmitted.filename} ({isSubmitted.date})
                        </p>
                      ) : (
                        <p style={{
                          fontSize: '0.8rem',
                          color: isOverdue ? '#f87171' : 'var(--primary)',
                          fontWeight: 600
                        }}>
                          {isOverdue ? '⚠️ SÜRESİ GEÇTİ:' : '⏰ Son Teslim Tarihi:'} {new Date(val.due_date).toLocaleDateString('tr-TR')}
                        </p>
                      )}
                    </div>
                    <div>
                      {isSubmitted ? (
                        <button
                          onClick={() => handleOpenSubmissionModal(assignment)}
                          className="btn-secondary"
                          style={{
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                            fontWeight: 700
                          }}
                        >
                          Teslimi Güncelle
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenSubmissionModal(assignment)}
                          style={{
                            background: isOverdue ? 'rgba(239, 68, 68, 0.1)' : 'var(--primary)',
                            color: isOverdue ? '#f87171' : '#000',
                            border: isOverdue ? '1px solid rgba(239, 68, 68, 0.2)' : 'none',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 700
                          }}
                        >
                          {isOverdue ? 'Geç Teslim Et ⚠️' : 'Ödevi Teslim Et'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      {/* SUBMISSION MODAL OVERLAY */}
      {isModalOpen && selectedAssignment && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(5, 7, 15, 0.85)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          animation: 'fadeIn 0.25s ease'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '550px',
            padding: '2.5rem',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            position: 'relative'
          }}>
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '1.25rem',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>

            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Ödev Teslim Paneli</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Öğretmeninizin atadığı <strong>"{(typeof selectedAssignment.value === 'string' ? JSON.parse(selectedAssignment.value) : selectedAssignment.value).title}"</strong> ödevi için yüklediğiniz dosyalardan birini seçin.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                YÜKLEDİĞİM DOSYALARDAN SEÇ:
              </label>
              
              {studentFiles.length === 0 ? (
                <div style={{
                  padding: '1.5rem',
                  border: '1px dashed var(--border-color)',
                  borderRadius: '10px',
                  textAlign: 'center',
                  background: 'rgba(255,255,255,0.01)'
                }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Henüz dosya deposuna yüklenmiş bir dosyanız bulunmuyor.
                  </p>
                  <button
                    onClick={() => {
                      setIsModalOpen(false)
                      window.location.href = '/dashboard/files'
                    }}
                    className="btn-primary"
                    style={{ padding: '8px 14px', fontSize: '0.8rem' }}
                  >
                    📁 Dosya Deposuna Git & Dosya Yükle
                  </button>
                </div>
              ) : (
                <select
                  value={selectedFileId}
                  onChange={(e) => setSelectedFileId(e.target.value)}
                  className="glass-input"
                  style={{ color: '#fff', fontSize: '0.9rem', padding: '12px' }}
                >
                  <option value="" style={{ background: '#0a0d18' }}>-- Teslim Dosyası Seçin --</option>
                  {studentFiles.map((file) => {
                    const fVal = typeof file.value === 'string' ? JSON.parse(file.value) : file.value
                    const uploadDate = new Date(file.date).toLocaleDateString('tr-TR')
                    return (
                      <option key={file.id} value={file.id} style={{ background: '#0a0d18' }}>
                        📁 {fVal.filename} ({uploadDate})
                      </option>
                    )
                  })}
                </select>
              )}
            </div>

            {studentFiles.length > 0 && (
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '12px' }}
                >
                  Vazgeç
                </button>
                <button
                  onClick={handleHomeworkSubmit}
                  className="btn-primary"
                  style={{ flex: 1.5, padding: '12px', fontWeight: 800 }}
                >
                  Ödevi Teslim Et
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
