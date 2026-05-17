'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function SupervisorDashboard() {
  const [stats, setStats] = useState({ users: 0, logs: 0, files: 0 })
  const [logs, setLogs] = useState<any[]>([])

  useEffect(() => {
    async function fetchData() {
      try {
        const resU = await fetch('/api/users')
        const dataU = await resU.json()
        
        const resL = await fetch('/api/logs')
        const dataL = await resL.json()

        const resF = await fetch('/api/files')
        const dataF = await resF.json()

        setStats({
          users: dataU.data?.length || 0,
          logs: dataL.data?.length || 0,
          files: dataF.data?.length || 0
        })

        if (dataL.data) {
          setLogs(dataL.data.slice(0, 5))
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchData()
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Supervisor Yönetim Paneli</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Tüm sistemi kontrol edebilir, yetkileri düzenleyebilir ve logları görebilirsiniz.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TOPLAM KULLANICI</p>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginTop: '8px' }}>{stats.users}</h2>
          <Link href="/dashboard/supervisor/users" style={{ color: 'var(--primary)', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 600, display: 'inline-block', marginTop: '12px' }}>
            Kullanıcıları Yönet →
          </Link>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TOPLAM DOSYA UPLOAD</p>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#10b981', marginTop: '8px' }}>{stats.files}</h2>
          <Link href="/dashboard/files" style={{ color: '#10b981', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 600, display: 'inline-block', marginTop: '12px' }}>
            Dosyaları İncele →
          </Link>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>SİSTEM LOGLARI</p>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#f59e0b', marginTop: '8px' }}>{stats.logs}</h2>
          <Link href="/dashboard/supervisor/logs" style={{ color: '#f59e0b', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 600, display: 'inline-block', marginTop: '12px' }}>
            Tümünü Görüntüle →
          </Link>
        </div>
      </div>

      {/* Recent Logs & Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* Recent logs */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Son Sistem İşlemleri (RabbitMQ Log Consumer)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {logs.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>Henüz işlem logu bulunmuyor.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} style={{
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <span className="badge badge-supervisor" style={{ fontSize: '0.6rem', marginRight: '8px' }}>{log.action}</span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      Entity: <strong>{log.entity}</strong> (ID: {log.entity_id || 'N/A'})
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {new Date(log.date).toLocaleString('tr-TR')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick settings control */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Hızlı İşlemler</h3>
          
          <Link href="/dashboard/supervisor/users" className="btn-primary" style={{ width: '100%', textDecoration: 'none' }}>
            ➕ Yeni Kullanıcı Ekle
          </Link>

          <Link href="/dashboard/supervisor/permissions" className="btn-secondary" style={{ width: '100%', textDecoration: 'none', textAlign: 'center' }}>
            🛡️ Upload Kısıtlama Ayarları
          </Link>

          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '1rem',
            border: '1px dashed var(--border-color)',
            borderRadius: '8px',
            fontSize: '0.85rem'
          }}>
            <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '8px' }}>MySQL & RabbitMQ Durumu</p>
            <p style={{ color: 'var(--text-secondary)' }}>Tüm CRUD ve Log işlemleri anlık olarak RabbitMQ kuyruklarına iletilmekte ve MySQL veritabanına JSON/JSONB formatında yazılmaktadır.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
