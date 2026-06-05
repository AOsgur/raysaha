// Genel amaçlı buton bileşeni
import LoadingSpinner from './LoadingSpinner'

export default function Button({
  children,
  onClick,
  tip = 'primary',    // 'primary' | 'secondary' | 'danger' | 'gold'
  yukleniyor = false,
  disabled = false,
  tam = false,        // tam genişlik
  kucuk = false,
  type = 'button',
  style = {},
}) {
  const siniflar = {
    primary:   'btn-primary',
    secondary: 'btn-secondary',
    danger:    'btn-danger',
    gold:      'btn-gold',
  }

  return (
    <button
      type={type}
      className={siniflar[tip] || 'btn-primary'}
      onClick={onClick}
      disabled={disabled || yukleniyor}
      style={{
        width: tam ? '100%' : undefined,
        padding: kucuk ? '6px 14px' : undefined,
        fontSize: kucuk ? 13 : undefined,
        ...style,
      }}
    >
      {yukleniyor ? <LoadingSpinner boyut={16} renk="currentColor" /> : null}
      {children}
    </button>
  )
}
