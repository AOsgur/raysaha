// Public paylaşım sayfası – auth gerektirmez, salt okunur
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import IkiSahaGorsel from '../components/Saha/IkiSahaGorsel'
import { DurumBadge, FormatBadge, MevkiBadge, ReytingBadge } from '../components/UI/Badge'
import { SayfaYukleniyor } from '../components/UI/LoadingSpinner'
import { VARSAYILAN_DIZILIS } from '../constants/mevkiler'
import { MapPin } from 'lucide-react'

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function tarihFormatla(str) {
  if (!str) return ''
  const t = new Date(str)
  return `${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}`
}

function isimHarfleri(ad, soyad) {
  return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase()
}

function OyuncuListesi({ oyuncular, takimRengi, baslik }) {
  return (
    <div className="card" style={{ padding: '14px 16px' }}>
      <h3 style={{
        fontFamily: 'Outfit', fontWeight: 700, fontSize: 15,
        color: takimRengi, marginBottom: 12,
      }}>
        {baslik}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {oyuncular.map((o, i) => (
          <div key={o.id || i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '6px 8px', borderRadius: 8,
            background: 'var(--bg-primary)',
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', overflow: 'hidden',
              border: `2px solid ${takimRengi}60`,
              background: 'var(--bg-elevated)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)',
              flexShrink: 0,
            }}>
              {o.foto_ic_saha ? (
                <img src={o.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
              ) : (
                isimHarfleri(o.ad, o.soyad)
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {o.nickname || `${o.ad} ${o.soyad}`}
              </div>
            </div>
            <MevkiBadge mevki={o.mevki} />
            <ReytingBadge reyting={o.reyting} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MacPaylas() {
  const { id } = useParams()
  const [mac, setMac]             = useState(null)
  const [takimA, setTakimA]       = useState([])
  const [takimB, setTakimB]       = useState([])
  const [yedekler, setYedekler]   = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [bulunamadi, setBulunamadi] = useState(false)

  useEffect(() => {
    const getir = async () => {
      setYukleniyor(true)
      const [macRes, oyuncuRes] = await Promise.all([
        supabase.from('maclar').select('*').eq('id', id).single(),
        supabase.from('mac_oyunculari').select('*, oyuncu:oyuncular(*)').eq('mac_id', id),
      ])

      if (macRes.error || !macRes.data) {
        setBulunamadi(true)
        setYukleniyor(false)
        return
      }

      setMac(macRes.data)

      const a = [], b = [], y = []
      ;(oyuncuRes.data || []).forEach(mo => {
        const o = { ...mo.oyuncu }
        if (mo.takim === 'A') a.push(o)
        else if (mo.takim === 'B') b.push(o)
        else y.push(o)
      })
      setTakimA(a)
      setTakimB(b)
      setYedekler(y)
      setYukleniyor(false)
    }
    getir()
  }, [id])

  if (yukleniyor) return <SayfaYukleniyor />

  if (bulunamadi) return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 12, color: 'var(--text-tertiary)',
    }}>
      <div style={{ fontSize: 48 }}>😕</div>
      <p style={{ fontSize: 16 }}>Maç bulunamadı veya silinmiş.</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '20px 16px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 24, color: 'var(--gold)' }}>
            ⚽ RaySaha
          </div>
        </div>

        {/* Maç bilgileri */}
        <div className="card" style={{ padding: '16px 20px', marginBottom: 20, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <FormatBadge format={mac.oyuncu_sayisi} />
            <DurumBadge durum={mac.durum} />
          </div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)' }}>
            {tarihFormatla(mac.tarih)} · {mac.saat?.slice(0, 5)}
          </div>
          {mac.konum && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 13, color: 'var(--text-tertiary)', marginTop: 4 }}>
              <MapPin size={13} /> {mac.konum}
            </div>
          )}
          <div style={{ marginTop: 10, fontSize: 15, fontWeight: 600 }}>
            <span style={{ color: mac.takim_a_renk }}>{mac.takim_a_ad}</span>
            <span style={{ color: 'var(--text-tertiary)', margin: '0 10px' }}>vs</span>
            <span style={{ color: mac.takim_b_renk }}>{mac.takim_b_ad}</span>
          </div>
        </div>

        {/* İki Saha */}
        <div style={{ marginBottom: 20 }}>
          <IkiSahaGorsel
            takimA={takimA}
            takimB={takimB}
            takimARenk={mac.takim_a_renk}
            takimBRenk={mac.takim_b_renk}
            takimAAd={mac.takim_a_ad}
            takimBAd={mac.takim_b_ad}
            format={mac.oyuncu_sayisi}
            dizilisA={mac.dizilis_a || VARSAYILAN_DIZILIS[mac.oyuncu_sayisi]}
            dizilisB={mac.dizilis_b || VARSAYILAN_DIZILIS[mac.oyuncu_sayisi]}
            gosterFoto={true}
          />
        </div>

        {/* İki takım listesi */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <OyuncuListesi oyuncular={takimA} takimRengi={mac.takim_a_renk} baslik={mac.takim_a_ad} />
          <OyuncuListesi oyuncular={takimB} takimRengi={mac.takim_b_renk} baslik={mac.takim_b_ad} />
        </div>


        {/* Footer */}
        <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 12, marginTop: 24 }}>
          RaySaha ile oluşturuldu ⚽
        </div>
      </div>
    </div>
  )
}
