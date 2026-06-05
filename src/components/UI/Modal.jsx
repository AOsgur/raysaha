// Premium modal – frosted glass
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function Modal({ acik, onKapat, baslik, children, genislik = 520 }) {
  useEffect(() => {
    if (!acik) return
    const handler = (e) => { if (e.key === 'Escape') onKapat() }
    document.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [acik, onKapat])

  if (!acik) return null

  return createPortal(
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9000,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        animation: 'scaleIn 0.2s ease both',
      }}
      onClick={e => { if (e.target === e.currentTarget) onKapat() }}
    >
      <div
        className="card scale-in"
        style={{
          width: '100%', maxWidth: genislik,
          maxHeight: '92vh',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)',
        }}
      >
        {/* Gold accent line */}
        <div style={{
          height: 2, flexShrink: 0,
          background: 'linear-gradient(90deg, var(--green-button), var(--gold), var(--green-button))',
        }} />

        {/* Başlık */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}>
          <h2 style={{
            fontFamily: 'Outfit', fontSize: 18, fontWeight: 700,
            color: 'var(--text-primary)',
          }}>
            {baslik}
          </h2>
          <button
            onClick={onKapat}
            style={{
              width: 32, height: 32,
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              borderRadius: 8, color: 'var(--text-tertiary)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.borderColor = 'var(--border-subtle)' }}
          >
            <X size={15} />
          </button>
        </div>

        {/* İçerik */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
