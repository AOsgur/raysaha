// Oyuncu listesi – arama, filtre, sıralama ve grid görünümü
import { useState, useMemo } from 'react'
import OyuncuKart from './OyuncuKart'
import { OyuncuKartSkeleton } from '../UI/SkeletonLoader'
import { MEVKILER } from '../../constants/mevkiler'
import { Search, Users } from 'lucide-react'

const SIRALA_SECENEKLERI = [
  { deger: 'reyting_azalan', etiket: 'Reyting ↓' },
  { deger: 'reyting_artan',  etiket: 'Reyting ↑' },
  { deger: 'isim_az',        etiket: 'İsim A–Z'  },
  { deger: 'mac_azalan',     etiket: 'Maç Sayısı ↓' },
]

export default function OyuncuListesi({ oyuncular, yukleniyor, onDuzenle, onSil }) {
  const [arama, setArama]         = useState('')
  const [mevkiFilt, setMevkiFilt] = useState('tumu')
  const [siralama, setSiralama]   = useState('reyting_azalan')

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

    if (siralama === 'reyting_azalan') liste.sort((a, b) => b.reyting - a.reyting)
    else if (siralama === 'reyting_artan') liste.sort((a, b) => a.reyting - b.reyting)
    else if (siralama === 'isim_az') liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
    else if (siralama === 'mac_azalan') liste.sort((a, b) => (b.oynanan_mac || 0) - (a.oynanan_mac || 0))

    return liste
  }, [oyuncular, arama, mevkiFilt, siralama])

  return (
    <div>
      {/* Filtre bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20, alignItems: 'center' }}>
        {/* Arama */}
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
          <Search size={15} style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-tertiary)', pointerEvents: 'none',
          }} />
          <input
            value={arama}
            onChange={e => setArama(e.target.value)}
            placeholder="Oyuncu ara…"
            style={{ paddingLeft: 36 }}
          />
        </div>

        {/* Mevki chips */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            onClick={() => setMevkiFilt('tumu')}
            style={{
              padding: '6px 14px', borderRadius: 99,
              border: `1px solid ${mevkiFilt === 'tumu' ? 'var(--gold)' : 'var(--border-subtle)'}`,
              background: mevkiFilt === 'tumu' ? 'rgba(212,175,55,0.1)' : 'transparent',
              color: mevkiFilt === 'tumu' ? 'var(--gold)' : 'var(--text-tertiary)',
              cursor: 'pointer', fontSize: 13, fontWeight: mevkiFilt === 'tumu' ? 600 : 400,
              transition: 'all 0.15s', fontFamily: 'DM Sans',
            }}
          >
            Tümü
          </button>
          {MEVKILER.map(m => (
            <button
              key={m.deger}
              onClick={() => setMevkiFilt(m.deger)}
              style={{
                padding: '6px 14px', borderRadius: 99,
                border: `1px solid ${mevkiFilt === m.deger ? m.renk : 'var(--border-subtle)'}`,
                background: mevkiFilt === m.deger ? `${m.renk}15` : 'transparent',
                color: mevkiFilt === m.deger ? m.renk : 'var(--text-tertiary)',
                cursor: 'pointer', fontSize: 13, fontWeight: mevkiFilt === m.deger ? 600 : 400,
                transition: 'all 0.15s', fontFamily: 'DM Sans',
              }}
            >
              {m.etiket}
            </button>
          ))}
        </div>

        {/* Sıralama */}
        <select
          value={siralama}
          onChange={e => setSiralama(e.target.value)}
          style={{ width: 'auto', padding: '8px 12px', fontSize: 13 }}
        >
          {SIRALA_SECENEKLERI.map(s => (
            <option key={s.deger} value={s.deger}>{s.etiket}</option>
          ))}
        </select>
      </div>

      {/* Sonuç sayısı */}
      {!yukleniyor && (
        <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 16, fontWeight: 500 }}>
          {filtreliOyuncular.length} oyuncu
        </p>
      )}

      {/* Kart grid */}
      {yukleniyor ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {Array.from({ length: 8 }).map((_, i) => <OyuncuKartSkeleton key={i} />)}
        </div>
      ) : filtreliOyuncular.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Users size={32} color="var(--text-tertiary)" strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', fontWeight: 600 }}>Oyuncu bulunamadı</p>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 4 }}>Arama veya filtre kriterlerini değiştirin</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {filtreliOyuncular.map(o => (
            <OyuncuKart key={o.id} oyuncu={o} onDuzenle={onDuzenle} onSil={onSil} />
          ))}
        </div>
      )}
    </div>
  )
}
