// Wizard Adım 3 – Kadro Oluşturma
import { useState } from 'react'
import { kadrolariOlustur, reytingFarkiYuksekMi, enIyiDizilis } from '../../utils/kadroAlgoritma'
import { MevkiBadge } from '../UI/Badge'
import { mevkiRengi } from '../../constants/mevkiler'
import { useOyuncular } from '../../hooks/useOyuncular'
import OyuncuForm from '../Oyuncu/OyuncuForm'
import { Zap, RefreshCw, AlertTriangle, Pencil } from 'lucide-react'

function FormaSimge({ cubuklu, boyut = 20 }) {
  const jerseyPath = 'M7,0.5 C6,2.5 4.5,3.5 2.5,3 L0,5.5 L3.5,7.5 L3.5,19.5 L18.5,19.5 L18.5,7.5 L22,5.5 L19.5,3 C17.5,3.5 16,2.5 15,0.5 C13.5,2.5 12,3.5 11,3.5 C10,3.5 8.5,2.5 7,0.5 Z'
  const collarPath = 'M7,0.5 C7.5,2.5 9,4 11,4 C13,4 14.5,2.5 15,0.5'
  return (
    <svg width={boyut} height={Math.round(boyut * 20 / 22)} viewBox="0 0 22 20" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      <path d={jerseyPath} fill={cubuklu ? '#0a0a0a' : '#f8f8f8'} />
      {cubuklu && (
        <>
          <rect x="3.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
          <rect x="8.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
          <rect x="13.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
        </>
      )}
      <path d={jerseyPath} fill="none" stroke={cubuklu ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'} strokeWidth="0.4" />
      <path d={collarPath} fill="none" stroke={cubuklu ? '#60A5FA' : 'rgba(0,0,0,0.2)'} strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  )
}

function OyuncuSatir({ oyuncu, takimRengi, cubuklu, secili, onTikla, onDuzenle }) {
  const mevki = oyuncu.mevkiOynanan || oyuncu.mevki
  return (
    <div
      onClick={onTikla}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 10px', borderRadius: 8,
        background: secili ? takimRengi + '22' : 'var(--bg-primary)',
        border: `1px solid ${secili ? takimRengi : oyuncu.ikincilPozisyonda ? 'rgba(168,85,247,0.3)' : takimRengi + '20'}`,
        cursor: 'pointer',
        outline: secili ? `2px solid ${takimRengi}` : 'none',
        transition: 'all 0.15s',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: '50%', overflow: 'hidden',
        border: `2px solid ${takimRengi}60`,
        background: cubuklu
          ? 'linear-gradient(160deg,#0f0f1a,#1a1a2e)'
          : 'linear-gradient(160deg,#ffffff,#f0f0f0)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {oyuncu.foto_ic_saha ? (
          <img src={oyuncu.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
        ) : (
          <FormaSimge renk={takimRengi} cubuklu={cubuklu} boyut={20} />
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {oyuncu.nickname || `${oyuncu.ad} ${oyuncu.soyad}`}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{
          fontSize: 11, fontWeight: 700, color: takimRengi,
          background: takimRengi + '18', borderRadius: 4,
          padding: '1px 5px', minWidth: 22, textAlign: 'center',
        }}>
          {oyuncu.reyting}
        </span>
        <MevkiBadge mevki={mevki} />
        {oyuncu.ikincilPozisyonda && (
          <span title="İkinci mevkiyle oynuyor" style={{
            fontSize: 9, fontWeight: 800, color: '#A855F7',
            background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.4)',
            borderRadius: 4, padding: '1px 4px', lineHeight: 1.4,
          }}>2.</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDuzenle(oyuncu) }}
          title="Oyuncuyu düzenle"
          style={{
            background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)',
            color: 'var(--gold)', cursor: 'pointer',
            width: 22, height: 22, borderRadius: 5,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 0, flexShrink: 0,
          }}
        >
          <Pencil size={11} />
        </button>
      </div>
    </div>
  )
}

export default function Adim3KadroOlustur({
  oyuncular, format,
  takimA, takimB, yedekler,
  takimARenk, takimBRenk, takimAAd, takimBAd,
  reytingA, reytingB,
  onKadroGuncelle, onTakimlarGuncelle, onSeciliOyuncuGuncelle,
  onTakimAdGuncelle, onTakimRenkGuncelle,
  onGeri, onIleri,
}) {
  const [otoDagildiMi, setOtoDagildiMi] = useState(false)
  const [seciliOyuncu, setSeciliOyuncu] = useState(null) // { id, takim }
  const [duzenlenenOyuncu, setDuzenlenenOyuncu] = useState(null)
  const { guncelle: oyuncuyuGuncelle } = useOyuncular()

  const oyuncuKaydet = async (form) => {
    const guncel = await oyuncuyuGuncelle(duzenlenenOyuncu.id, form)
    const birlestir = o => (o.id === guncel.id ? { ...o, ...guncel } : o)
    const yeniA = takimA.map(birlestir)
    const yeniB = takimB.map(birlestir)
    const reytingTopla = (liste) => liste.reduce((s, o) => s + (o.reytingOynanan ?? o.reyting), 0)
    onTakimlarGuncelle(yeniA, yeniB, reytingTopla(yeniA), reytingTopla(yeniB))
    onSeciliOyuncuGuncelle?.(guncel)
  }

  const oyuncuyaSec = (oyuncu, takim) => {
    if (!seciliOyuncu) {
      setSeciliOyuncu({ id: oyuncu.id, takim })
      return
    }
    if (seciliOyuncu.id === oyuncu.id) {
      setSeciliOyuncu(null)
      return
    }
    if (seciliOyuncu.takim === takim) {
      setSeciliOyuncu({ id: oyuncu.id, takim })
      return
    }
    // Farklı takım → yer değiştir
    const idA = takim === 'B' ? seciliOyuncu.id : oyuncu.id
    const idB = takim === 'B' ? oyuncu.id : seciliOyuncu.id
    const oyA = takimA.find(o => o.id === idA)
    const oyB = takimB.find(o => o.id === idB)
    if (!oyA || !oyB) { setSeciliOyuncu(null); return }
    const yeniA = takimA.map(o => o.id === idA ? oyB : o)
    const yeniB = takimB.map(o => o.id === idB ? oyA : o)
    const yeniReytingA = yeniA.reduce((s, o) => s + (o.reytingOynanan ?? o.reyting), 0)
    const yeniReytingB = yeniB.reduce((s, o) => s + (o.reytingOynanan ?? o.reyting), 0)
    onTakimlarGuncelle(yeniA, yeniB, yeniReytingA, yeniReytingB)
    setSeciliOyuncu(null)
  }

  const otomatikOlustur = () => {
    const sonuc = kadrolariOlustur(oyuncular, format)
    onKadroGuncelle({
      ...sonuc,
      dizilisA: enIyiDizilis(sonuc.takimA, format),
      dizilisB: enIyiDizilis(sonuc.takimB, format),
    })
    setOtoDagildiMi(true)
  }

  const farkYuksek = reytingFarkiYuksekMi(reytingA, reytingB)
  const fark       = Math.abs(reytingA - reytingB)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Otomatik oluştur */}
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <button className="btn-gold" onClick={otomatikOlustur} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Zap size={16} />
          Kadroları Otomatik Oluştur
        </button>
        {otoDagildiMi && (
          <button
            className="btn-secondary"
            style={{ marginLeft: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={otomatikOlustur}
          >
            <RefreshCw size={14} /> Yeniden Dağıt
          </button>
        )}
      </div>

      {/* Reyting karşılaştırma */}
      {otoDagildiMi && (
        <div style={{
          padding: '12px 16px',
          background: farkYuksek ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)',
          border: `1px solid ${farkYuksek ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 12, flexWrap: 'wrap',
          fontSize: 14,
        }}>
          <span style={{ color: takimARenk, fontWeight: 700 }}>{takimAAd}: {reytingA}</span>
          <span style={{ color: 'var(--text-tertiary)' }}>⚖️</span>
          <span style={{ color: takimBRenk, fontWeight: 700 }}>{takimBAd}: {reytingB}</span>
          <span style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>|</span>
          <span style={{ color: farkYuksek ? 'var(--red)' : 'var(--green-success)', fontWeight: 600 }}>
            Fark: {fark}
          </span>
          {farkYuksek && (
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: 'var(--red)', fontSize: 12, marginTop: 4 }}>
              <AlertTriangle size={13} /> Reyting farkı yüksek!
            </div>
          )}
        </div>
      )}

      {/* İki takım */}
      {otoDagildiMi && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {seciliOyuncu && (
            <div style={{
              gridColumn: '1 / -1', textAlign: 'center',
              fontSize: 12, color: 'var(--gold)',
              padding: '6px 12px', borderRadius: 8,
              background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)',
            }}>
              Oyuncu seçildi — karşı takımdan değiştirmek istediğin oyuncuya tıkla
            </div>
          )}
          {[
            { ad: takimAAd, renk: takimARenk, oyuncular: takimA, reyting: reytingA, takim: 'A' },
            { ad: takimBAd, renk: takimBRenk, oyuncular: takimB, reyting: reytingB, takim: 'B' },
          ].map(({ ad, renk, oyuncular: liste, reyting, takim }) => (
            <div key={takim} className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <input
                  value={ad}
                  onChange={e => onTakimAdGuncelle(takim, e.target.value)}
                  style={{
                    flex: 1, padding: '6px 10px', fontSize: 14, fontWeight: 600,
                    color: renk, background: 'var(--bg-primary)',
                  }}
                />
                <input
                  type="color"
                  value={renk}
                  onChange={e => onTakimRenkGuncelle(takim, e.target.value)}
                  style={{ width: 36, padding: '2px', flexShrink: 0 }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {liste.map(o => (
                  <OyuncuSatir
                    key={o.id} oyuncu={o} takimRengi={renk}
                    cubuklu={takim === 'A'}
                    secili={seciliOyuncu?.id === o.id}
                    onTikla={() => oyuncuyaSec(o, takim)}
                    onDuzenle={(oyu) => setDuzenlenenOyuncu(oyu)}
                  />
                ))}
              </div>
              <div style={{
                marginTop: 10, paddingTop: 8,
                borderTop: '1px solid var(--border-subtle)',
                fontSize: 12, color: 'var(--text-secondary)',
              }}>
                Toplam: <strong style={{ color: renk }}>{reyting}</strong>
                {' | '}
                Ort: <strong style={{ color: 'var(--text-secondary)' }}>
                  {liste.length ? (reyting / liste.length).toFixed(1) : 0}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}


      {!otoDagildiMi && (
        <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-tertiary)' }}>
          <p style={{ fontSize: 14 }}>
            {oyuncular.length} oyuncu seçildi. Otomatik dağıtmak için butona tıklayın.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
        <button className="btn-secondary" onClick={onGeri}>← Geri</button>
        <button className="btn-primary" onClick={onIleri} disabled={!otoDagildiMi}>
          İleri →
        </button>
      </div>

      <OyuncuForm
        acik={!!duzenlenenOyuncu}
        onKapat={() => setDuzenlenenOyuncu(null)}
        oyuncu={duzenlenenOyuncu}
        onKaydet={oyuncuKaydet}
      />
    </div>
  )
}
