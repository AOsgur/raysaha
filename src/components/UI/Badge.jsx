// Rozet bileşenleri – FotMob premium
import { mevkiBadgeClass, mevkiEtiketi, durumBadgeClass, DURUM_ETIKETI } from '../../constants/mevkiler'

export function MevkiBadge({ mevki }) {
  return <span className={`badge ${mevkiBadgeClass(mevki)}`}>{mevkiEtiketi(mevki)}</span>
}

export function DurumBadge({ durum }) {
  return <span className={`badge ${durumBadgeClass(durum)}`}>{DURUM_ETIKETI[durum] || durum}</span>
}

export function FormatBadge({ format }) {
  return (
    <span className="badge badge-ortaSaha">
      {format}v{format}
    </span>
  )
}

export function ReytingBadge({ reyting }) {
  const renk = reyting >= 85 ? 'var(--gold)' : reyting >= 70 ? 'var(--green-success)' : reyting >= 50 ? 'var(--blue)' : reyting >= 30 ? 'var(--yellow)' : 'var(--red)'
  const bg   = reyting >= 85 ? 'rgba(212,175,55,0.12)' : reyting >= 70 ? 'rgba(34,197,94,0.12)' : reyting >= 50 ? 'rgba(59,130,246,0.12)' : reyting >= 30 ? 'rgba(234,179,8,0.12)' : 'rgba(239,68,68,0.12)'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: bg, color: renk,
      border: `1px solid ${bg.replace('0.12', '0.3')}`,
      borderRadius: 99, padding: '2px 8px',
      fontSize: 11, fontWeight: 700,
      fontFamily: 'Outfit, sans-serif',
    }}>
      ⭐ {reyting}
    </span>
  )
}
