// Yükleme animasyonu
export default function LoadingSpinner({ boyut = 36, renk = 'var(--gold)', merkez = false }) {
  const spinner = (
    <div style={{
      width: boyut, height: boyut,
      borderRadius: '50%',
      border: `2px solid ${renk}20`,
      borderTop: `2px solid ${renk}`,
      animation: 'spin 0.75s linear infinite',
    }} />
  )

  if (merkez) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', padding: 48 }}>
      {spinner}
    </div>
  )
  return spinner
}

export function SayfaYukleniyor() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      minHeight: '60vh', gap: 16,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: '2px solid rgba(212,175,55,0.15)',
        borderTop: '2px solid var(--gold)',
        animation: 'spin 0.75s linear infinite',
      }} />
      <p style={{
        fontSize: 10, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: 700,
        background: 'linear-gradient(135deg, var(--gold-light), var(--gold))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
      }}>
        Yükleniyor
      </p>
    </div>
  )
}
