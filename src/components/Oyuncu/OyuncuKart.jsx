// Oyuncu kartı – FotMob premium kart
import { mevkiRengi } from '../../constants/mevkiler'
import { MevkiBadge } from '../UI/Badge'
import { Pencil, Trash2 } from 'lucide-react'

function isimHarfleri(ad, soyad) {
  return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase()
}

function reytingRengi(r) {
  if (r >= 85) return 'var(--gold)'
  if (r >= 70) return 'var(--green-success)'
  if (r >= 50) return 'var(--blue)'
  if (r >= 30) return 'var(--yellow)'
  return 'var(--red)'
}

export default function OyuncuKart({ oyuncu, onDuzenle, onSil }) {
  const mRenk = mevkiRengi(oyuncu.mevki)
  const rRenk = reytingRengi(oyuncu.reyting)

  const reytingGradient = oyuncu.reyting >= 85
    ? 'linear-gradient(135deg, var(--gold-light), var(--gold))'
    : `linear-gradient(135deg, ${rRenk}DD, ${rRenk}99)`

  return (
    <div
      className="card"
      style={{
        overflow: 'hidden',
        transition: 'transform 0.22s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.22s',
        cursor: 'default',
        borderTop: `2px solid ${oyuncu.reyting >= 85 ? 'var(--gold)' : mRenk + '55'}`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)'
        e.currentTarget.style.boxShadow = oyuncu.reyting >= 85
          ? '0 16px 48px rgba(0,0,0,0.5), 0 0 32px rgba(212,175,55,0.15)'
          : `0 12px 40px rgba(0,0,0,0.5), 0 0 20px ${mRenk}18`
        e.currentTarget.querySelector('.kart-aksiyonlar').style.opacity = '1'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = ''
        e.currentTarget.style.boxShadow = ''
        e.currentTarget.querySelector('.kart-aksiyonlar').style.opacity = '0'
      }}
    >
      {/* Reyting rozeti — sol üst */}
      <div style={{
        position: 'absolute', top: 10, left: 10, zIndex: 10,
        width: 40, height: 40,
        background: oyuncu.reyting >= 85
          ? 'rgba(212,175,55,0.18)'
          : `${rRenk}20`,
        border: oyuncu.reyting >= 85
          ? '1.5px solid rgba(212,175,55,0.5)'
          : `1.5px solid ${rRenk}45`,
        borderRadius: 10,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(8px)',
        boxShadow: oyuncu.reyting >= 85 ? '0 0 12px rgba(212,175,55,0.2)' : 'none',
      }}>
        <span style={{
          fontFamily: 'Outfit', fontWeight: 900, fontSize: 14, lineHeight: 1,
          color: rRenk,
        }}>
          {oyuncu.reyting}
        </span>
        <span style={{ fontSize: 7, color: rRenk, opacity: 0.7, fontWeight: 700, letterSpacing: 0.5 }}>
          RTG
        </span>
      </div>

      {/* Mevki rozeti — sağ üst */}
      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 10 }}>
        <MevkiBadge mevki={oyuncu.mevki} />
      </div>

      {/* Fotoğraf alanı */}
      <div style={{
        height: 160,
        background: oyuncu.foto_ic_saha
          ? 'transparent'
          : `linear-gradient(160deg, ${mRenk}18, var(--bg-elevated) 60%)`,
        position: 'relative', overflow: 'hidden',
      }}>
        {oyuncu.foto_ic_saha ? (
          <img src={oyuncu.foto_ic_saha} alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{
              fontFamily: 'Outfit', fontWeight: 900, fontSize: 64,
              color: mRenk, opacity: 0.08, userSelect: 'none', position: 'absolute',
            }}>
              {isimHarfleri(oyuncu.ad, oyuncu.soyad)}
            </span>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: `linear-gradient(135deg, ${mRenk}22, ${mRenk}08)`,
              border: `2px solid ${mRenk}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 24px ${mRenk}15`,
            }}>
              <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 26, color: mRenk }}>
                {isimHarfleri(oyuncu.ad, oyuncu.soyad)}
              </span>
            </div>
          </div>
        )}
        {/* Alt fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
          background: 'linear-gradient(0deg, var(--bg-card) 0%, transparent 100%)',
        }} />
      </div>

      {/* Bilgi alanı */}
      <div style={{ padding: '10px 14px 14px' }}>
        <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {oyuncu.ad} {oyuncu.soyad}
        </div>
        {oyuncu.nickname && (
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontStyle: 'italic', marginTop: 2 }}>
            "{oyuncu.nickname}"
          </div>
        )}

        {/* Reyting bar */}
        <div style={{ marginTop: 10, height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${oyuncu.reyting}%`,
            background: oyuncu.reyting >= 85
              ? 'linear-gradient(90deg, var(--gold-dim), var(--gold-light))'
              : `linear-gradient(90deg, ${rRenk}66, ${rRenk})`,
            borderRadius: 2,
            boxShadow: `0 0 6px ${rRenk}45`,
            transition: 'width 0.6s ease',
          }} />
        </div>

        {/* Alt satır */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 5, height: 5, borderRadius: '50%',
              background: 'var(--text-tertiary)',
            }} />
            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {oyuncu.oynanan_mac || 0} maç
            </span>
          </div>
          {oyuncu.mevki_detay && (
            <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
              {oyuncu.mevki_detay}
            </span>
          )}
        </div>
      </div>

      {/* Hover aksiyon butonları */}
      <div className="kart-aksiyonlar" style={{
        position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 6,
      }}>
        <button
          onClick={e => { e.stopPropagation(); onDuzenle(oyuncu) }}
          title="Düzenle"
          style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(15,20,25,0.9)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(212,175,55,0.25)',
            color: 'var(--text-primary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue)'; e.currentTarget.style.borderColor = 'var(--blue)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,20,25,0.9)'; e.currentTarget.style.borderColor = 'rgba(212,175,55,0.25)' }}
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); onSil(oyuncu) }}
          title="Sil"
          style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(15,20,25,0.9)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(239,68,68,0.25)',
            color: 'var(--red)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--red)'; e.currentTarget.style.color = '#FFF' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,20,25,0.9)'; e.currentTarget.style.color = 'var(--red)' }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}
