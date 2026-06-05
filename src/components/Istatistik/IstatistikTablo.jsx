// İstatistik sıralama tablosu
import { useState } from 'react'
import { MevkiBadge, ReytingBadge } from '../UI/Badge'
import { TabloSatirSkeleton } from '../UI/SkeletonLoader'

const AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function tarihFormatla(tarihStr) {
  if (!tarihStr) return '—'
  const t = new Date(tarihStr)
  return `${t.getDate()} ${AYLAR_KISA[t.getMonth()]}`
}

function isimHarfleri(ad, soyad) {
  return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase()
}

const SIRALAMA_SECENEKLERI = [
  { deger: 'mac_azalan',     etiket: 'Maç Sayısı ↓' },
  { deger: 'katilim_azalan', etiket: 'Katılım % ↓' },
  { deger: 'reyting_azalan', etiket: 'Reyting ↓' },
  { deger: 'isim_az',        etiket: 'İsim A–Z' },
]

const MEVKI_FILTRELERI = [
  { deger: 'tumu',     etiket: 'Tümü' },
  { deger: 'kaleci',   etiket: 'K' },
  { deger: 'defans',   etiket: 'D' },
  { deger: 'ortaSaha', etiket: 'O' },
  { deger: 'forvet',   etiket: 'F' },
]

export default function IstatistikTablo({ istatistikler, yukleniyor }) {
  const [siralama, setSiralama] = useState('mac_azalan')
  const [mevkiFilt, setMevkiFilt] = useState('tumu')

  const sirali = [...istatistikler]
    .filter(o => mevkiFilt === 'tumu' || o.mevki === mevkiFilt)
    .sort((a, b) => {
      if (siralama === 'mac_azalan')     return (b.oynanan_mac || 0) - (a.oynanan_mac || 0)
      if (siralama === 'katilim_azalan') return (b.katilim_yuzde || 0) - (a.katilim_yuzde || 0)
      if (siralama === 'reyting_azalan') return b.reyting - a.reyting
      if (siralama === 'isim_az')        return a.ad.localeCompare(b.ad, 'tr')
      return 0
    })

  return (
    <div>
      {/* Kontroller */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={siralama}
          onChange={e => setSiralama(e.target.value)}
          style={{ width: 'auto', padding: '7px 12px', fontSize: 13 }}
        >
          {SIRALAMA_SECENEKLERI.map(s => (
            <option key={s.deger} value={s.deger}>{s.etiket}</option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: 6 }}>
          {MEVKI_FILTRELERI.map(({ deger, etiket }) => (
            <button
              key={deger}
              onClick={() => setMevkiFilt(deger)}
              style={{
                padding: '6px 12px', borderRadius: 99,
                border: `1px solid ${mevkiFilt === deger ? 'var(--gold)' : 'var(--border-subtle)'}`,
                background: mevkiFilt === deger ? 'rgba(212,175,55,0.1)' : 'transparent',
                color: mevkiFilt === deger ? 'var(--gold)' : 'var(--text-tertiary)',
                cursor: 'pointer', fontSize: 12, fontWeight: mevkiFilt === deger ? 700 : 400,
                transition: 'all 0.15s', fontFamily: 'DM Sans',
              }}
            >
              {etiket}
            </button>
          ))}
        </div>
      </div>

      {/* Tablo */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {['#', '', 'İsim', 'Mevki', 'Reyting', 'Toplam', 'Oynanan', 'Katılım %', 'Son Maç'].map((h, i) => (
                <th key={i} style={{
                  padding: '10px 12px', textAlign: i <= 1 ? 'center' : 'left',
                  color: 'var(--text-tertiary)', fontWeight: 600, whiteSpace: 'nowrap',
                  fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5,
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {yukleniyor ? (
              <TabloSatirSkeleton satirSayisi={8} />
            ) : sirali.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>
                  Veri bulunamadı
                </td>
              </tr>
            ) : (
              sirali.map((o, i) => {
                const katilim = o.katilim_yuzde || 0
                const katilimRenk = katilim >= 70 ? 'var(--green-success)' : katilim >= 40 ? 'var(--yellow)' : 'var(--red)'
                return (
                  <tr
                    key={o.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Sıra */}
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      {i < 3 ? (
                        <span style={{
                          fontFamily: 'Outfit', fontWeight: 800, fontSize: 14,
                          color: i === 0 ? 'var(--gold)' : i === 1 ? '#A8B8C8' : '#CD7F32',
                        }}>{i + 1}</span>
                      ) : (
                        <span style={{ color: 'var(--text-tertiary)', fontWeight: 600 }}>{i + 1}</span>
                      )}
                    </td>
                    {/* Avatar */}
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%', overflow: 'hidden',
                        background: 'var(--bg-elevated)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}>
                        {o.foto_ic_saha ? (
                          <img src={o.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                        ) : (
                          isimHarfleri(o.ad, o.soyad)
                        )}
                      </div>
                    </td>
                    {/* İsim */}
                    <td style={{ padding: '10px 12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                      <div>{o.ad} {o.soyad}</div>
                      {o.nickname && (
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                          "{o.nickname}"
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px 12px' }}><MevkiBadge mevki={o.mevki} /></td>
                    <td style={{ padding: '10px 12px' }}><ReytingBadge reyting={o.reyting} /></td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', textAlign: 'center' }}>{o.toplam_mac}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', textAlign: 'center' }}>{o.oynanan_mac}</td>
                    {/* Katılım % */}
                    <td style={{ padding: '10px 12px', minWidth: 110 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 5, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{
                            height: '100%', width: `${katilim}%`,
                            background: katilimRenk,
                            borderRadius: 3, transition: 'width 0.5s ease',
                          }} />
                        </div>
                        <span style={{ fontSize: 12, minWidth: 32, textAlign: 'right', color: katilimRenk, fontWeight: 600 }}>
                          {katilim}%
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-tertiary)', fontSize: 12 }}>
                      {tarihFormatla(o.son_mac_tarihi)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
