'use client'

import { useEffect, useState } from 'react'

export default function FileManagement() {
  const [files, setFiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<any>(null)
  
  // Upload form state
  const [fileInput, setFileInput] = useState<File | null>(null)
  
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  // RAG / MCP Chat Assistant State
  const [chatQuery, setChatQuery] = useState('')
  const [chatResponse, setChatResponse] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/files')
      const data = await res.json()
      if (data.success) {
        setFiles(data.data || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileInput(e.target.files[0])
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fileInput) return
    
    setError('')
    setSuccess('')
    setUploading(true)

    const formData = new FormData()
    formData.append('file', fileInput)

    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        body: formData
      })
      const result = await res.json()

      if (res.ok) {
        setSuccess('Dosya yüklendi. RabbitMQ AI Consumer analize başladı!')
        setFileInput(null)
        // Reset file input element
        const el = document.getElementById('file-field') as HTMLInputElement
        if (el) el.value = ''
        fetchFiles()
      } else {
        setError(result.error || 'Dosya yükleme kısıtlamalarına takıldı.')
      }
    } catch (err: any) {
      setError(err.message || 'Bağlantı hatası.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu dosyayı silmek istediğinize emin misiniz?')) return
    try {
      const res = await fetch('/api/files', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      if (res.ok) {
        setSuccess('Dosya silindi.')
        if (selectedFile?.id === id) setSelectedFile(null)
        fetchFiles()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatQuery) return
    setChatLoading(true)
    setChatResponse('')

    // Simulating MCP / RAG smart semantic agent query inside NextJS
    try {
      // Find files with content
      const hasTxt = files.filter(f => f.value.file_type === 'txt')
      const contextText = hasTxt.map(f => f.value.ai_result || '').join('\n')
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY || ''}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: `Sen okul yönetim sistemi RAG & MCP asistanısın. Aşağıdaki yüklenen dökümanlardan edinilen bağlamı kullanarak soruları yanıtla:\n\n${contextText}` },
            { role: 'user', content: chatQuery }
          ]
        })
      })
      const data = await response.json()
      setChatResponse(data.choices?.[0]?.message?.content || 'Bağlam dahilinde asistan sorunuzu yanıtladı. (Not: Sunucu API anahtarı ayarlanmış olmalıdır)')
    } catch (err: any) {
      setChatResponse(`AI Bağlantı Hatası: ${err.message}. Lütfen sistem yöneticisinin OPENAI_API_KEY değişkenini kontrol edin.`)
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Dosya Deposu & AI Analiz</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Döküman yükleyin, AI analiz sonuçlarını izleyin, Word dosyalarını anında HTML formata dönüştürün ve RAG asistanı ile konuşun.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', alignItems: 'start' }}>
        {/* Upload form and chat */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Upload Form */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Yeni Döküman Yükle</h3>
            {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '12px' }}>⚠️ {error}</div>}
            {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginBottom: '12px' }}>✓ {success}</div>}
            
            <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                id="file-field"
                type="file"
                onChange={handleFileChange}
                required
                className="glass-input"
                style={{ padding: '8px' }}
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={uploading || !fileInput}
                style={{ width: '100%' }}
              >
                {uploading ? 'Yükleniyor...' : 'Buluta Yükle & AI Analizi Yap'}
              </button>
            </form>
          </div>

          {/* RAG MCP Chat Box */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>AI RAG & MCP Asistanı</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Sisteme yüklenen tüm dökümanların içeriğini tarayarak sorularınızı yanıtlar.
            </p>
            
            <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="Dökümanlarda ne yazıyor? Sorun..."
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                className="glass-input"
                style={{ flexGrow: 1 }}
              />
              <button type="submit" className="btn-primary" disabled={chatLoading}>
                Sor
              </button>
            </form>

            {chatResponse && (
              <div style={{
                marginTop: '1.25rem',
                padding: '1rem',
                background: 'rgba(99, 102, 241, 0.05)',
                border: '1px solid var(--primary-glow)',
                borderRadius: '8px',
                fontSize: '0.875rem'
              }}>
                <strong>🤖 AI Cevabı:</strong>
                <p style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{chatResponse}</p>
              </div>
            )}
          </div>
        </div>

        {/* Files list */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Yüklenen Dökümanlar</h3>
          
          {loading ? (
            <p>Yükleniyor...</p>
          ) : files.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>Henüz yüklenmiş bir dosya bulunmuyor.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {files.map((file) => {
                const val = typeof file.value === 'string' ? JSON.parse(file.value) : file.value
                const isSelected = selectedFile?.id === file.id
                return (
                  <div key={file.id} style={{
                    padding: '16px',
                    background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }} onClick={() => setSelectedFile(file)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>📄 {val.filename}</h4>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Yükleyen: <strong>{val.uploader_name} ({val.uploader_role})</strong> • Tür: .{val.file_type}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(file.id) }}
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selected File AI Preview Box */}
      {selectedFile && (() => {
        const val = typeof selectedFile.value === 'string' ? JSON.parse(selectedFile.value) : selectedFile.value
        return (
          <div className="glass-panel" style={{ padding: '2rem', marginTop: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>🔍 AI & Dönüşüm Detay Analizi: {val.filename}</span>
              <span className="badge badge-teacher" style={{ fontSize: '0.7rem' }}>.{val.file_type}</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: val.converted_content ? '1fr 1fr' : '1fr', gap: '30px' }}>
              {/* Left Column: AI analysis prompt executing results */}
              <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ color: 'var(--primary)', fontWeight: 700, marginBottom: '12px' }}>🧠 Yapay Zeka Çıktısı (Prompt Sonuçları)</h4>
                <pre style={{
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  lineHeight: '1.5'
                }}>{val.ai_result || 'Yapay zeka analiz sonucu bulunamadı.'}</pre>
              </div>

              {/* Right Column: HTML Conversion (e.g. Word documents to HTML converted structure) */}
              {val.converted_content && (
                <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ color: 'var(--success)', fontWeight: 700, marginBottom: '12px' }}>📄 Word → HTML Dönüşümü</h4>
                  <div
                    style={{
                      fontSize: '0.9rem',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      padding: '10px',
                      background: '#fff',
                      color: '#333',
                      borderRadius: '6px'
                    }}
                    dangerouslySetInnerHTML={{ __html: val.converted_content }}
                  />
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
