// Premium toast bildirimleri
import { createContext, useContext, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react'

const ToastContext = createContext(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast, ToastProvider içinde kullanılmalı')
  return ctx
}

function ToastItem({ toast, onKapat }) {
  const config = {
    basari: { border: 'var(--green-success)', iconColor: 'var(--green-success)', Ikon: CheckCircle },
    hata:   { border: 'var(--red)',           iconColor: 'var(--red)',           Ikon: XCircle },
    bilgi:  { border: 'var(--blue)',           iconColor: 'var(--blue)',          Ikon: Info },
    uyari:  { border: 'var(--yellow)',         iconColor: 'var(--yellow)',        Ikon: AlertTriangle },
  }
  const c = config[toast.tip] || config.bilgi

  return (
    <div
      className="toast-enter"
      onClick={() => onKapat(toast.id)}
      style={{
        background: 'var(--bg-card)',
        border: `1px solid var(--border-subtle)`,
        borderLeft: `3px solid ${c.border}`,
        borderRadius: 12,
        padding: '12px 16px',
        display: 'flex', alignItems: 'center', gap: 12,
        minWidth: 280, maxWidth: 380,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        cursor: 'pointer',
      }}
    >
      <c.Ikon size={20} color={c.iconColor} strokeWidth={2.5} style={{ flexShrink: 0 }} />
      <span style={{ color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.4, fontWeight: 500 }}>
        {toast.mesaj}
      </span>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toastlar, setToastlar] = useState([])

  const kapat = useCallback((id) => {
    setToastlar(prev => prev.filter(t => t.id !== id))
  }, [])

  const goster = useCallback((mesaj, tip = 'bilgi', sure = 4000) => {
    const id = Date.now() + Math.random()
    setToastlar(prev => [...prev, { id, mesaj, tip }])
    setTimeout(() => kapat(id), sure)
  }, [kapat])

  const basari = useCallback((m, s) => goster(m, 'basari', s), [goster])
  const hata   = useCallback((m, s) => goster(m, 'hata', s || 5000), [goster])
  const bilgi  = useCallback((m, s) => goster(m, 'bilgi', s), [goster])
  const uyari  = useCallback((m, s) => goster(m, 'uyari', s), [goster])

  return (
    <ToastContext.Provider value={{ goster, basari, hata, bilgi, uyari }}>
      {children}
      {createPortal(
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 99999,
          display: 'flex', flexDirection: 'column', gap: 8,
          pointerEvents: 'none',
        }}>
          {toastlar.map(t => (
            <div key={t.id} style={{ pointerEvents: 'all' }}>
              <ToastItem toast={t} onKapat={kapat} />
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}
