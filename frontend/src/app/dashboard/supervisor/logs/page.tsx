'use client'

import { useEffect, useState } from 'react'

export default function SupervisorLogs() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch('/api/logs')
        const data = await res.json()
        if (data.success) {
          setLogs(data.data || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchLogs()
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Sistem Logları</h1>
        <p style={{ color: 'var(--text-secondary)' }}>RabbitMQ Log Consumer tarafından toplanan tüm CRUD, Upload ve Auth hareketleri.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>İşlem Günlüğü</h3>
        {loading ? (
          <p>Yükleniyor...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>ID</th>
                  <th style={{ padding: '12px' }}>Tarih</th>
                  <th style={{ padding: '12px' }}>Kullanıcı / Aktör ID</th>
                  <th style={{ padding: '12px' }}>Aksiyon</th>
                  <th style={{ padding: '12px' }}>Tablo / Entity</th>
                  <th style={{ padding: '12px' }}>Entity ID</th>
                  <th style={{ padding: '12px' }}>IP Adresi</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px' }}>{log.id}</td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{new Date(log.date).toLocaleString('tr-TR')}</td>
                    <td style={{ padding: '12px' }}>ID: {log.user_id}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-supervisor" style={{ fontSize: '0.65rem' }}>{log.action}</span>
                    </td>
                    <td style={{ padding: '12px' }}><strong>{log.entity}</strong></td>
                    <td style={{ padding: '12px' }}>{log.entity_id || 'N/A'}</td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{log.result === 'success' ? '🟢 Success' : '🔴 Failed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
