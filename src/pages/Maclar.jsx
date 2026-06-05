// Maç listesi sayfası
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMaclar } from '../hooks/useMaclar'
import MacKart from '../components/Mac/MacKart'
import { MacKartSkeleton } from '../components/UI/SkeletonLoader'
import { Plus, Calendar } from 'lucide-react'

const DURUM_FILTRELERI = [
  { deger: 'tumu',           etiket: 'Tümü',           renk: 'var(--text-secondary)' },
  { deger: 'planlaniyor',    etiket: 'Planlanıyor',    renk: 'var(--yellow)' },
  { deger: 'kadrolar_hazir', etiket: 'Kadrolar Hazır', renk: 'var(--blue)' },
  { deger: 'oynandi',        etiket: 'Oynandı',        renk: 'var(--green-success)' },
]

export default function Maclar() {
  const { maclar, yukleniyor } = useMaclar()
  const [durumFilt, setDurumFilt] = useState('tumu')

  const filtreliMaclar = maclar.filter(m =>
    durumFilt === 'tumu' || m.durum === durumFilt
  )

  return (
    <div className="page-content" style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Başlık */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h1 style={{
            fontFamily: 'Outfit', fontWeight: 800, fontSize: 28,
            color: 'var(--text-primary)',
          }}>
            Maçlar
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>
            {maclar.length} maç kayıtlı
          </p>
        </div>
        <Link
          to="/mac/yeni"
          className="btn-primary"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Plus size={16} />
          Yeni Maç Oluştur
        </Link>
      </div>

      {/* Durum filtreleri */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {DURUM_FILTRELERI.map(({ deger, etiket, renk }) => {
          const aktif = durumFilt === deger
          return (
            <button
              key={deger}
              onClick={() => setDurumFilt(deger)}
              style={{
                padding: '7px 16px', borderRadius: 99,
                border: `1px solid ${aktif ? renk : 'var(--border-subtle)'}`,
                background: aktif ? `${renk}15` : 'transparent',
                color: aktif ? renk : 'var(--text-tertiary)',
                cursor: 'pointer', fontSize: 13, fontWeight: aktif ? 600 : 400,
                transition: 'all 0.15s',
                fontFamily: 'DM Sans',
              }}
            >
              {etiket}
            </button>
          )
        })}
      </div>

      {/* Maç listesi */}
      {yukleniyor ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Array.from({ length: 5 }).map((_, i) => <MacKartSkeleton key={i} />)}
        </div>
      ) : filtreliMaclar.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Calendar size={32} color="var(--text-tertiary)" strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', fontWeight: 600 }}>Maç bulunamadı</p>
          {maclar.length === 0 && (
            <Link to="/mac/yeni" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 20, textDecoration: 'none' }}>
              <Plus size={16} /> İlk Maçı Oluştur
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtreliMaclar.map(mac => (
            <MacKart key={mac.id} mac={mac} />
          ))}
        </div>
      )}
    </div>
  )
}
