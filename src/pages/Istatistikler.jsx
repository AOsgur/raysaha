// İstatistikler sayfası – podium + özet kartlar + sıralama tablosu
import { useState } from 'react'
import { useIstatistikler } from '../hooks/useIstatistikler'
import Podium from '../components/Istatistik/Podium'
import IstatistikTablo from '../components/Istatistik/IstatistikTablo'
import { SayfaYukleniyor } from '../components/UI/LoadingSpinner'

const TARIH_FILTRELERI = [
  { deger: 'tumu',     etiket: 'Tüm Zamanlar' },
  { deger: 'bu_ay',    etiket: 'Bu Ay' },
  { deger: 'son_3_ay', etiket: 'Son 3 Ay' },
  { deger: 'son_6_ay', etiket: 'Son 6 Ay' },
]

function isimHarfleri(ad, soyad) {
  return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase()
}

function OzetKarti({ etiket, deger, alt, oyuncu, renk = 'var(--green-success)' }) {
  if (oyuncu) {
    return (
      <div className="card" style={{ padding: '18px 16px', borderTop: `2px solid ${renk}` }}>
        <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {etiket}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%', overflow: 'hidden',
            background: 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', flexShrink: 0,
            border: `2px solid ${renk}25`,
          }}>
            {oyuncu.foto_ic_saha ? (
              <img src={oyuncu.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
            ) : (
              isimHarfleri(oyuncu.ad, oyuncu.soyad)
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
              {oyuncu.nickname || `${oyuncu.ad} ${oyuncu.soyad}`}
            </div>
            <div style={{ fontSize: 12, color: renk, marginTop: 2, fontWeight: 600 }}>
              {oyuncu.oynanan_mac} maç
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card" style={{ padding: '18px 16px', borderTop: `2px solid ${renk}` }}>
      <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {etiket}
      </p>
      <div className="stat-num" style={{ fontSize: 36, color: renk, lineHeight: 1 }}>
        {deger}
      </div>
      {alt && <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 6 }}>{alt}</p>}
    </div>
  )
}

export default function Istatistikler() {
  const [tarihFilt, setTarihFilt] = useState('tumu')
  const {
    istatistikler, enAktifler, toplamOynananMac,
    ortalamaKatilim, enAzOynayan,
    yukleniyor,
  } = useIstatistikler(tarihFilt)

  return (
    <div className="page-content" style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Başlık */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          fontFamily: 'Outfit', fontWeight: 800, fontSize: 28,
          color: 'var(--text-primary)',
        }}>
          İstatistikler
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>
          Oyuncu performans ve katılım verileri
        </p>
      </div>

      {/* Tarih filtresi */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
        {TARIH_FILTRELERI.map(({ deger, etiket }) => (
          <button
            key={deger}
            onClick={() => setTarihFilt(deger)}
            style={{
              padding: '7px 16px', borderRadius: 99,
              border: `1px solid ${tarihFilt === deger ? 'var(--gold)' : 'var(--border-subtle)'}`,
              background: tarihFilt === deger ? 'rgba(212,175,55,0.1)' : 'transparent',
              color: tarihFilt === deger ? 'var(--gold)' : 'var(--text-tertiary)',
              cursor: 'pointer', fontSize: 13, fontWeight: tarihFilt === deger ? 600 : 400,
              transition: 'all 0.15s', fontFamily: 'DM Sans',
            }}
          >
            {etiket}
          </button>
        ))}
      </div>

      {yukleniyor ? <SayfaYukleniyor /> : (
        <>
          {/* Podium */}
          {enAktifler.length > 0 && (
            <div className="card" style={{
              padding: '24px 16px', marginBottom: 24, overflow: 'hidden',
              background: 'linear-gradient(160deg, var(--bg-card) 0%, var(--bg-primary) 100%)',
            }}>
              <div style={{ textAlign: 'center', marginBottom: 8 }}>
                <span style={{
                  fontFamily: 'Outfit', fontSize: 11, fontWeight: 700,
                  color: 'var(--gold)', letterSpacing: 3, textTransform: 'uppercase',
                }}>
                  🏆 En Aktif Oyuncular
                </span>
              </div>
              <Podium enAktifler={enAktifler} />
            </div>
          )}

          {/* Özet kartları */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 14, marginBottom: 24,
          }}>
            <OzetKarti etiket="Toplam Oynanan Maç" deger={toplamOynananMac} alt="oynandı statüsünde" renk="var(--green-success)" />
            <OzetKarti etiket="Ortalama Katılım"   deger={`${ortalamaKatilim}%`} renk="var(--blue)" />
            <OzetKarti etiket="Bu Dönemin En Aktifi" oyuncu={enAktifler[0] || null} renk="var(--gold)" />
            <OzetKarti etiket="En Az Oynayan"       oyuncu={enAzOynayan}           renk="var(--red)" />
          </div>

          {/* Sıralama tablosu */}
          <div className="card" style={{ padding: '24px 20px' }}>
            <h2 style={{
              fontFamily: 'Outfit', fontSize: 16, fontWeight: 700,
              color: 'var(--text-secondary)', marginBottom: 20,
              paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)',
            }}>
              Oyuncu Sıralaması
            </h2>
            <IstatistikTablo istatistikler={istatistikler} yukleniyor={yukleniyor} />
          </div>
        </>
      )}
    </div>
  )
}
