// Wizard Adım 2 – Oyuncu Seçimi
import { useState, useMemo } from 'react'
import { MevkiBadge } from '../UI/Badge'
import { MEVKILER } from '../../constants/mevkiler'
import { Search, UserPlus, X } from 'lucide-react'

function mevkiDagilimi(oyuncular) {
  const say = { kaleci: 0, defans: 0, ortaSaha: 0, forvet: 0 }
  oyuncular.forEach(o => { if (say[o.mevki] !== undefined) say[o.mevki]++ })
  return say
}

function OyuncuSatiri({ oyuncu, secili, onToggle }) {
  return (
    <div
      onClick={onToggle}
      style={{
        display: 'grid',
        gridTemplateColumns: '32px 1fr auto 30px',
        alignItems: 'center',
        gap: 8,
        padding: '7px 10px', borderRadius: 8,
        cursor: 'pointer',
        background: secili ? 'rgba(212,175,55,0.08)' : 'transparent',
        border: `1px solid ${secili ? 'rgba(212,175,55,0.2)' : 'transparent'}`,
        opacity: secili ? 0.65 : 1,
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { if (!secili) e.currentTarget.style.background = 'var(--bg-elevated)' }}
      onMouseLeave={e => { if (!secili) e.currentTarget.style.background = 'transparent' }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: '50%', overflow: 'hidden',
        background: 'var(--bg-elevated)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)',
      }}>
        {oyuncu.foto_ic_saha ? (
          <img src={oyuncu.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
        ) : (
          `${oyuncu.ad?.[0]}${oyuncu.soyad?.[0]}`
        )}
      </div>

      <div style={{ overflow: 'hidden' }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {oyuncu.ad} {oyuncu.soyad}
          {oyuncu.nickname && (
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontStyle: 'italic', marginLeft: 4 }}>
              "{oyuncu.nickname}"
            </span>
          )}
        </div>
      </div>

      <MevkiBadge mevki={oyuncu.mevki} />
      <span style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 700, fontFamily: 'Outfit', textAlign: 'right' }}>
        {oyuncu.reyting}
      </span>
    </div>
  )
}

const BOS_YENI_OYUNCU = { ad: '', soyad: '', nickname: '', mevki: '', reyting: 60 }

export default function Adim2OyuncuSec({ oyuncular, seciliOyuncular, format, onSec, onGeri, onIleri, onOyuncuEkle }) {
  const [arama, setArama] = useState('')
  const [mevkiFilt, setMevkiFilt] = useState('tumu')
  const [yeniFormAcik, setYeniFormAcik] = useState(false)
  const [yeniForm, setYeniForm] = useState({ ...BOS_YENI_OYUNCU })
  const [yeniYukleniyor, setYeniYukleniyor] = useState(false)
  const [yeniHata, setYeniHata] = useState('')
  const hedefSayi = format * 2

  const seciliIdler = new Set(seciliOyuncular.map(o => o.id))

  const filtreliOyuncular = useMemo(() => {
    let liste = [...oyuncular]
    if (arama.trim()) {
      const q = arama.toLowerCase()
      liste = liste.filter(o =>
        o.ad.toLowerCase().includes(q) ||
        o.soyad.toLowerCase().includes(q) ||
        (o.nickname || '').toLowerCase().includes(q)
      )
    }
    if (mevkiFilt !== 'tumu') {
      liste = liste.filter(o => o.mevki === mevkiFilt)
    }
    return liste.sort((a, b) => b.reyting - a.reyting)
  }, [oyuncular, arama, mevkiFilt])

  const toggleOyuncu = (oyuncu) => {
    if (seciliIdler.has(oyuncu.id)) {
      onSec(seciliOyuncular.filter(o => o.id !== oyuncu.id))
    } else if (seciliOyuncular.length < hedefSayi) {
      onSec([...seciliOyuncular, oyuncu])
    }
  }

  const yeniOyuncuKaydet = async (e) => {
    e.preventDefault()
    setYeniHata('')
    if (!yeniForm.ad.trim()) { setYeniHata('Ad zorunludur'); return }
    if (!yeniForm.soyad.trim()) { setYeniHata('Soyad zorunludur'); return }
    if (!yeniForm.mevki) { setYeniHata('Mevki seçiniz'); return }
    setYeniYukleniyor(true)
    try {
      const yeniOyuncu = await onOyuncuEkle({
        ad: yeniForm.ad.trim(),
        soyad: yeniForm.soyad.trim(),
        nickname: yeniForm.nickname.trim() || null,
        mevki: yeniForm.mevki,
        reyting: yeniForm.reyting,
        aktif: true,
      })
      // Havuza eklenen oyuncuyu otomatik seç (yer varsa)
      if (yeniOyuncu && seciliOyuncular.length < hedefSayi) {
        onSec([...seciliOyuncular, yeniOyuncu])
      }
      setYeniForm({ ...BOS_YENI_OYUNCU })
      setYeniFormAcik(false)
    } catch (err) {
      setYeniHata(err.message)
    } finally {
      setYeniYukleniyor(false)
    }
  }

  const dagılım = mevkiDagilimi(seciliOyuncular)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
        {/* Sol – Havuz */}
        <div style={{
          background: 'var(--bg-primary)', borderRadius: 10,
          border: '1px solid var(--border-subtle)',
          display: 'flex', flexDirection: 'column',
          maxHeight: 500,
        }}>
          <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Oyuncu Havuzu
              </p>
              <button
                onClick={() => { setYeniFormAcik(v => !v); setYeniHata('') }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '4px 8px', borderRadius: 6, cursor: 'pointer',
                  fontSize: 11, fontWeight: 700,
                  background: yeniFormAcik ? 'rgba(212,175,55,0.15)' : 'var(--bg-elevated)',
                  border: `1px solid ${yeniFormAcik ? 'rgba(212,175,55,0.4)' : 'var(--border-subtle)'}`,
                  color: yeniFormAcik ? 'var(--gold)' : 'var(--text-secondary)',
                }}
              >
                {yeniFormAcik ? <X size={12} /> : <UserPlus size={12} />}
                {yeniFormAcik ? 'Vazgeç' : 'Yeni Oyuncu'}
              </button>
            </div>

            {/* Yeni oyuncu mini formu */}
            {yeniFormAcik && (
              <form onSubmit={yeniOyuncuKaydet} style={{
                background: 'var(--bg-elevated)', borderRadius: 8,
                border: '1px solid rgba(212,175,55,0.2)',
                padding: '10px 10px 8px', marginBottom: 8,
                display: 'flex', flexDirection: 'column', gap: 6,
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <input
                    value={yeniForm.ad}
                    onChange={e => setYeniForm(f => ({ ...f, ad: e.target.value }))}
                    placeholder="Ad *"
                    style={{ padding: '5px 8px', fontSize: 12 }}
                    autoFocus
                  />
                  <input
                    value={yeniForm.soyad}
                    onChange={e => setYeniForm(f => ({ ...f, soyad: e.target.value }))}
                    placeholder="Soyad *"
                    style={{ padding: '5px 8px', fontSize: 12 }}
                  />
                </div>
                <input
                  value={yeniForm.nickname}
                  onChange={e => setYeniForm(f => ({ ...f, nickname: e.target.value }))}
                  placeholder="Takma ad (opsiyonel)"
                  style={{ padding: '5px 8px', fontSize: 12 }}
                />
                {/* Mevki seçici */}
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {MEVKILER.map(m => (
                    <button
                      key={m.deger}
                      type="button"
                      onClick={() => setYeniForm(f => ({ ...f, mevki: m.deger }))}
                      style={{
                        padding: '3px 7px', borderRadius: 6, cursor: 'pointer', fontSize: 11, fontWeight: 700,
                        border: `1px solid ${yeniForm.mevki === m.deger ? m.renk : 'var(--border-subtle)'}`,
                        background: yeniForm.mevki === m.deger ? m.renk + '20' : 'transparent',
                        color: yeniForm.mevki === m.deger ? m.renk : 'var(--text-tertiary)',
                      }}
                    >{m.etiket}</button>
                  ))}
                </div>
                {/* Reyting */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Reyting:</span>
                  <input
                    type="range" min={0} max={100}
                    value={yeniForm.reyting}
                    onChange={e => setYeniForm(f => ({ ...f, reyting: +e.target.value }))}
                    style={{ flex: 1 }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold)', fontFamily: 'Outfit', minWidth: 24, textAlign: 'right' }}>
                    {yeniForm.reyting}
                  </span>
                </div>
                {yeniHata && (
                  <span style={{ fontSize: 11, color: 'var(--red)' }}>{yeniHata}</span>
                )}
                <button
                  type="submit"
                  disabled={yeniYukleniyor}
                  style={{
                    padding: '5px 12px', borderRadius: 6, cursor: 'pointer',
                    background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.4)',
                    color: 'var(--gold)', fontWeight: 700, fontSize: 12,
                    alignSelf: 'flex-end',
                  }}
                >
                  {yeniYukleniyor ? '⏳ Ekleniyor…' : '+ Havuza Ekle & Seç'}
                </button>
              </form>
            )}

            <div style={{ position: 'relative', marginBottom: 8 }}>
              <Search size={14} style={{
                position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)', pointerEvents: 'none',
              }} />
              <input
                value={arama}
                onChange={e => setArama(e.target.value)}
                placeholder="Ara…"
                style={{ paddingLeft: 32 }}
              />
            </div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <button
                onClick={() => setMevkiFilt('tumu')}
                style={{
                  padding: '3px 8px', borderRadius: 99,
                  border: `1px solid ${mevkiFilt === 'tumu' ? 'var(--gold)' : 'var(--border-subtle)'}`,
                  background: mevkiFilt === 'tumu' ? 'rgba(212,175,55,0.1)' : 'transparent',
                  color: mevkiFilt === 'tumu' ? 'var(--gold)' : 'var(--text-tertiary)',
                  cursor: 'pointer', fontSize: 11, fontFamily: 'DM Sans',
                }}
              >Tümü</button>
              {MEVKILER.map(m => (
                <button
                  key={m.deger}
                  onClick={() => setMevkiFilt(m.deger)}
                  style={{
                    padding: '3px 8px', borderRadius: 99,
                    border: `1px solid ${mevkiFilt === m.deger ? m.renk : 'var(--border-subtle)'}`,
                    background: mevkiFilt === m.deger ? m.renk + '18' : 'transparent',
                    color: mevkiFilt === m.deger ? m.renk : 'var(--text-tertiary)',
                    cursor: 'pointer', fontSize: 11, fontFamily: 'DM Sans',
                  }}
                >{m.etiket}</button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '4px 4px 4px 8px' }}>
            {filtreliOyuncular.map(o => (
              <OyuncuSatiri
                key={o.id}
                oyuncu={o}
                secili={seciliIdler.has(o.id)}
                onToggle={() => toggleOyuncu(o)}
              />
            ))}
          </div>
        </div>

        {/* Sağ – Seçilenler */}
        <div style={{
          background: 'var(--bg-primary)', borderRadius: 10,
          border: '1px solid var(--border-subtle)',
          display: 'flex', flexDirection: 'column',
          maxHeight: 500,
        }}>
          <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Katılacaklar
              </p>
              <span style={{
                fontSize: 12, fontWeight: 700,
                color: seciliOyuncular.length >= hedefSayi ? 'var(--green-success)' : 'var(--yellow)',
              }}>
                {seciliOyuncular.length}/{hedefSayi}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, fontSize: 11 }}>
              <span style={{ color: 'var(--yellow)' }}>K:{dagılım.kaleci}</span>
              <span style={{ color: 'var(--blue)' }}>D:{dagılım.defans}</span>
              <span style={{ color: 'var(--green-success)' }}>OS:{dagılım.ortaSaha}</span>
              <span style={{ color: 'var(--red)' }}>F:{dagılım.forvet}</span>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '4px 4px 4px 8px' }}>
            {seciliOyuncular.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13, padding: '24px 0' }}>
                Sol listeden oyuncu seçin
              </p>
            ) : (
              seciliOyuncular.map((o, i) => (
                <OyuncuSatiri
                  key={o.id}
                  oyuncu={{ ...o, ekstra: i >= hedefSayi ? '(yedek)' : '' }}
                  secili={false}
                  onToggle={() => toggleOyuncu(o)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button className="btn-secondary" onClick={onGeri}>← Geri</button>
        <button className="btn-primary" onClick={onIleri} disabled={seciliOyuncular.length < 2}>
          İleri →
        </button>
      </div>
    </div>
  )
}
