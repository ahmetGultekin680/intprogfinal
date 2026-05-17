import Link from 'next/link'

export default function LandingPage() {
  return (
    <main style={{
      minHeight: '100vh',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      backgroundColor: '#070a13',
      backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, transparent 60%)',
      overflow: 'hidden'
    }}>
      {/* Decorative Glow Orbs */}
      <div style={{ top: '10%', left: '10%' }} className="bg-glow-orb"></div>
      <div style={{ bottom: '10%', right: '10%' }} className="bg-glow-orb"></div>

      <header style={{
        textAlign: 'center',
        marginBottom: '3rem',
        zIndex: 10
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          padding: '8px 16px',
          borderRadius: '9999px',
          color: '#818cf8',
          fontSize: '0.875rem',
          fontWeight: 600,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          marginBottom: '1rem'
        }}>
          ✨ AKILLI OKUL YÖNETİM SİSTEMİ
        </div>
        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem',
          letterSpacing: '-0.03em',
          lineHeight: '1.2'
        }}>
          Geleceğin Eğitim Platformu
        </h1>
        <p style={{
          fontSize: '1.125rem',
          color: 'var(--text-secondary)',
          maxWidth: '600px',
          margin: '0 auto',
          fontWeight: 400
        }}>
          Öğrenci, öğretmen, veli ve yönetim modüllerini tek çatı altında toplayan, RabbitMQ tabanlı yüksek performanslı ve AI entegrasyonlu yönetim paneli.
        </p>
      </header>

      {/* Role Selection Container */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        width: '100%',
        maxWidth: '1100px',
        zIndex: 10,
        marginBottom: '4rem'
      }}>
        {/* Supervisor Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="badge badge-supervisor" style={{ width: 'fit-content' }}>SUPERVISOR</span>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Yönetim & Yetki</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', flexGrow: 1 }}>
            Kullanıcı CRUD işlemleri, dinamik yükleme yetki kısıtlamaları ve tüm sistem loglarının izlenmesi.
          </p>
          <Link href="/login?role=supervisor" className="btn-primary" style={{ marginTop: '1rem' }}>
            Yönetici Girişi
          </Link>
        </div>

        {/* Teacher Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="badge badge-teacher" style={{ width: 'fit-content' }}>ÖĞRETMEN</span>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Eğitim & Değerlendirme</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', flexGrow: 1 }}>
            Not girişi, ödev yükleme, yoklama takibi ve yüklenen dökümanların AI analizi.
          </p>
          <Link href="/login?role=teacher" className="btn-primary" style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
            Öğretmen Girişi
          </Link>
        </div>

        {/* Student Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="badge badge-student" style={{ width: 'fit-content' }}>ÖĞRENCİ</span>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Akademik Takip</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', flexGrow: 1 }}>
            Ders programı, notlar, ödev teslimleri ve akıllı soru/cevap RAG asistan paneli.
          </p>
          <Link href="/login?role=student" className="btn-primary" style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            Öğrenci Girişi
          </Link>
        </div>

        {/* Parent Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="badge badge-parent" style={{ width: 'fit-content' }}>VELİ</span>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Gelişim & İletişim</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', flexGrow: 1 }}>
            Öğrencinin yoklama, not ve ödev durumu ile öğretmenlerle doğrudan mesajlaşma.
          </p>
          <Link href="/login?role=parent" className="btn-primary" style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' }}>
            Veli Girişi
          </Link>
        </div>
      </section>

      {/* Database & RabbitMQ Stats Preview */}
      <footer className="glass-panel" style={{
        padding: '1.5rem 3rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        alignItems: 'center',
        gap: '2rem',
        width: '100%',
        maxWidth: '1100px',
        zIndex: 10
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>RabbitMQ</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Event-Driven RPC & Logging</p>
        </div>
        <div style={{ height: '30px', width: '1px', background: 'var(--border-color)' }}></div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>MySQL 8.0</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>JSON / JSONB Hybrid Schema</p>
        </div>
        <div style={{ height: '30px', width: '1px', background: 'var(--border-color)' }}></div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f59e0b' }}>AI Engine</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>MCP & RAG Pipeline</p>
        </div>
      </footer>
    </main>
  )
}
