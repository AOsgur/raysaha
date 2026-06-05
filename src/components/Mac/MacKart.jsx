// Maç listesi kartı – FotMob skor kartı
import { Link } from 'react-router-dom'
import { DurumBadge, FormatBadge } from '../UI/Badge'

const AYLAR_KISA = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']

function durumRenk(durum) {
  if (durum === 'oynandi')        return 'var(--green-success)'
  if (durum === 'kadrolar_hazir') return 'var(--blue)'
  return 'var(--gold)'
}

export default function MacKart({ mac }) {
  const tarih = mac.tarih ? new Date(mac.tarih) : null
  const gun   = tarih ? tarih.getDate() : '?'
  const ay    = tarih ? AYLAR_KISA[tarih.getMonth()] : ''
  const dr    = durumRenk(mac.durum)

  return (
    <div
      className="card"
      style={{
        display: 'flex', alignItems: 'stretch',
        padding: 0, overflow: 'hidden',
        opacity: mac.durum === 'oynandi' ? 0.72 : 1,
        transition: 'transform 0.2s, box-shadow 0.2s, opacity 0.2s',
        borderLeft: `3px solid ${dr}`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateX(3px)'
        e.currentTarget.style.boxShadow = `0 8px 36px rgba(0,0,0,0.4)`
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = ''
        e.currentTarget.style.boxShadow = ''
        e.currentTarget.style.opacity = mac.durum === 'oynandi' ? '0.72' : '1'
      }}
    >
      {/* Tarih kutusu */}
      <div style={{
        minWidth: 64, padding: '16px 12px',
        background: `linear-gradient(135deg, ${dr}18, ${dr}06)`,
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 1,
      }}>
        <span style={{
          fontFamily: 'Outfit', fontWeight: 900, fontSize: 26,
          color: 'var(--text-primary)', lineHeight: 1,
        }}>
          {gun}
        </span>
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: 1,
          textTransform: 'uppercase', color: dr,
        }}>
          {ay}
        </span>
      </div>

      {/* İçerik */}
      <div style={{ flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 5 }}>
        <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          {mac.konum || 'Konum belirtilmedi'}
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 400, fontFamily: 'DM Sans' }}>
            · {mac.saat?.slice(0,5)}
          </span>
        </div>

        {mac.takim_a_ad && (
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: mac.takim_a_renk || 'var(--red)', fontWeight: 700 }}>{mac.takim_a_ad}</span>
            <span style={{ color: 'var(--text-tertiary)', fontSize: 10, letterSpacing: 1 }}>VS</span>
            <span style={{ color: mac.takim_b_renk || 'var(--blue)', fontWeight: 700 }}>{mac.takim_b_ad}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <FormatBadge format={mac.oyuncu_sayisi} />
          <DurumBadge durum={mac.durum} />
        </div>
      </div>

      {/* CTA */}
      <div style={{
        display: 'flex', alignItems: 'center', padding: '0 16px',
        borderLeft: '1px solid var(--border-subtle)',
      }}>
        <Link
          to={`/mac/${mac.id}`}
          style={{
            padding: '9px 18px',
            background: 'linear-gradient(135deg, var(--gold-light), var(--gold))',
            color: '#0F1419',
            borderRadius: 10,
            textDecoration: 'none', fontSize: 13, fontWeight: 800,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(212,175,55,0.25)',
            transition: 'all 0.2s', letterSpacing: 0.3,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.04)'
            e.currentTarget.style.boxShadow = '0 6px 24px rgba(212,175,55,0.4)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = ''
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(212,175,55,0.25)'
          }}
        >
          Gör →
        </Link>
      </div>
    </div>
  )
}
