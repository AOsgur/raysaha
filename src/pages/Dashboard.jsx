// Ana sayfa – FotMob / EA FC premium
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { DurumBadge, FormatBadge } from '../components/UI/Badge'
import { SayfaYukleniyor } from '../components/UI/LoadingSpinner'
import { Users, Calendar, CheckCircle, Trophy, Plus, ChevronRight, MapPin } from 'lucide-react'

const AYLAR = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']

function tarihYaz(str) {
  if (!str) return ''
  const t = new Date(str)
  return `${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}`
}

function StatKarti({ etiket, deger, Ikon, renk, alt }) {
  return (
    <div className="card" style={{
      padding: '20px',
      borderTop: `2px solid ${renk}`,
      transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)'
        e.currentTarget.style.boxShadow = `0 16px 40px rgba(0,0,0,0.4)`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = ''
        e.currentTarget.style.boxShadow = ''
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{
            fontSize: 10, fontWeight: 700, letterSpacing: 1.2,
            textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: 10,
          }}>
            {etiket}
          </p>
          <p className="stat-num" style={{
            fontSize: 36, lineHeight: 1, color: renk,
          }}>
            {deger ?? '—'}
          </p>
          {alt && <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 5 }}>{alt}</p>}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${renk}15`,
          border: `1px solid ${renk}25`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Ikon size={20} color={renk} strokeWidth={2} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [yük, setYük] = useState(true)
  const [ozet, setOzet] = useState({
    toplamOyuncu: 0, toplamMac: 0, buAyOynanan: 0,
    enAktif: null, yaklasanMac: null, sonMaclar: [],
  })

  useEffect(() => {
    const getir = async () => {
      setYük(true)
      try {
        const buAy  = new Date(); buAy.setDate(1)
        const bugun = new Date().toISOString().split('T')[0]

        const [o, m, ba, a, y, s] = await Promise.all([
          supabase.from('oyuncular').select('id',{count:'exact'}).eq('aktif',true),
          supabase.from('maclar').select('id',{count:'exact'}),
          supabase.from('maclar').select('id',{count:'exact'}).eq('durum','oynandi').gte('tarih', buAy.toISOString().split('T')[0]),
          supabase.from('oyuncu_istatistikleri').select('*').eq('aktif',true).order('oynanan_mac',{ascending:false}).limit(1),
          supabase.from('maclar').select('*').in('durum',['planlaniyor','kadrolar_hazir']).gte('tarih',bugun).order('tarih',{ascending:true}).order('saat',{ascending:true}).limit(1),
          supabase.from('maclar').select('*').order('tarih',{ascending:false}).limit(5),
        ])
        setOzet({
          toplamOyuncu: o.count||0, toplamMac: m.count||0,
          buAyOynanan: ba.count||0, enAktif: a.data?.[0]||null,
          yaklasanMac: y.data?.[0]||null, sonMaclar: s.data||[],
        })
      } catch {}
      setYük(false)
    }
    getir()
  }, [])

  if (yük) return <SayfaYukleniyor />

  return (
    <div className="page-content" style={{ maxWidth: 960, margin: '0 auto' }}>

      {/* ── Hero ── */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontFamily: 'Outfit', fontWeight: 800, fontSize: 48,
          letterSpacing: '-2px', lineHeight: 1, marginBottom: 6,
          color: 'var(--text-primary)',
        }}>
          Ray<span style={{
            background: 'linear-gradient(135deg, var(--gold-light), var(--gold))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>Saha</span>
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>
          Halısaha kadro yönetimi — maç, oyuncu, istatistik
        </p>
      </div>

      {/* ── Stat kartları ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 14, marginBottom: 28,
      }}>
        <StatKarti etiket="Toplam Oyuncu" deger={ozet.toplamOyuncu} Ikon={Users}        renk="var(--gold)" />
        <StatKarti etiket="Toplam Maç"    deger={ozet.toplamMac}    Ikon={Calendar}     renk="var(--blue)" />
        <StatKarti etiket="Bu Ay Oynandı" deger={ozet.buAyOynanan}  Ikon={CheckCircle}  renk="var(--green-success)" alt="oynandı" />

        {/* En aktif oyuncu */}
        <div className="card" style={{
          padding: '20px',
          borderTop: '2px solid var(--gold)',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,0.4)' }}
          onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
        >
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: 10 }}>
            En Aktif Oyuncu
          </p>
          {ozet.enAktif ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                overflow: 'hidden', border: '1.5px solid rgba(212,175,55,0.35)',
                background: 'var(--bg-elevated)', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)',
              }}>
                {ozet.enAktif.foto_ic_saha
                  ? <img src={ozet.enAktif.foto_ic_saha} style={{ width:'100%',height:'100%',objectFit:'cover' }} alt="" />
                  : `${ozet.enAktif.ad?.[0]}${ozet.enAktif.soyad?.[0]}`}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                  {ozet.enAktif.nickname || `${ozet.enAktif.ad} ${ozet.enAktif.soyad}`}
                </div>
                <div style={{ fontSize: 12, color: 'var(--gold)', marginTop: 2, fontWeight: 600 }}>
                  {ozet.enAktif.oynanan_mac} maç
                </div>
              </div>
            </div>
          ) : (
            <span style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>Henüz veri yok</span>
          )}
        </div>
      </div>

      {/* ── Yaklaşan maç ── */}
      {ozet.yaklasanMac && (
        <div className="card" style={{
          marginBottom: 28, overflow: 'hidden',
          borderLeft: '3px solid var(--gold)',
        }}>
          <div style={{
            padding: '10px 20px',
            background: 'linear-gradient(90deg, rgba(212,175,55,0.08), transparent)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <div className="gold-pulse" style={{
              width: 7, height: 7, borderRadius: '50%',
              background: 'var(--gold)',
            }} />
            <span style={{
              fontSize: 10, fontWeight: 800, letterSpacing: 2.5,
              textTransform: 'uppercase', color: 'var(--gold)',
            }}>
              Yaklaşan Maç
            </span>
          </div>

          <div style={{
            padding: '20px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 12,
          }}>
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <FormatBadge format={ozet.yaklasanMac.oyuncu_sayisi} />
                <DurumBadge durum={ozet.yaklasanMac.durum} />
              </div>
              <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 20, color: 'var(--text-primary)' }}>
                {tarihYaz(ozet.yaklasanMac.tarih)}
                <span style={{ color: 'var(--text-tertiary)', fontWeight: 400, fontSize: 16, marginLeft: 10 }}>
                  {ozet.yaklasanMac.saat?.slice(0,5)}
                </span>
              </div>
              {ozet.yaklasanMac.konum && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-tertiary)', marginTop: 4 }}>
                  <MapPin size={13} />
                  {ozet.yaklasanMac.konum}
                </div>
              )}
            </div>
            <Link to={`/mac/${ozet.yaklasanMac.id}`} className="btn-gold" style={{ textDecoration: 'none' }}>
              Kadroyu Gör →
            </Link>
          </div>
        </div>
      )}

      {/* ── Hızlı erişim ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2.5, textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
            Hızlı Erişim
          </span>
          <div className="divider" style={{ flex: 1 }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          {[
            { yol: '/mac/yeni',      Ikon: Plus,    etiket: 'Yeni Maç',     renk: 'var(--gold)' },
            { yol: '/oyuncular',     Ikon: Users,   etiket: 'Oyuncu Ekle',  renk: 'var(--blue)' },
            { yol: '/istatistikler', Ikon: Trophy,  etiket: 'İstatistikler', renk: 'var(--green-success)' },
          ].map(({ yol, Ikon, etiket, renk }) => (
            <Link
              key={yol} to={yol}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 10, padding: '22px 12px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: 14, textDecoration: 'none',
                color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.borderColor = `${renk}`
                e.currentTarget.style.boxShadow = `0 12px 32px rgba(0,0,0,0.3)`
                e.currentTarget.style.color = 'var(--text-primary)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = ''
                e.currentTarget.style.borderColor = 'var(--border-card)'
                e.currentTarget.style.boxShadow = ''
                e.currentTarget.style.color = 'var(--text-secondary)'
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${renk}15`,
                border: `1px solid ${renk}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Ikon size={22} color={renk} strokeWidth={2} />
              </div>
              {etiket}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Son maçlar ── */}
      {ozet.sonMaclar.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2.5, textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
              Son Maçlar
            </span>
            <div className="divider" style={{ flex: 1 }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ozet.sonMaclar.map(mac => {
              const dr = mac.durum === 'oynandi' ? 'var(--green-success)' : mac.durum === 'kadrolar_hazir' ? 'var(--blue)' : 'var(--gold)'
              return (
                <Link
                  key={mac.id} to={`/mac/${mac.id}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 16px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 12, textDecoration: 'none',
                    color: 'var(--text-secondary)', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--bg-card-hover)'
                    e.currentTarget.style.borderColor = 'var(--border-subtle)'
                    e.currentTarget.style.transform = 'translateX(4px)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--bg-card)'
                    e.currentTarget.style.borderColor = 'var(--border-card)'
                    e.currentTarget.style.transform = ''
                  }}
                >
                  <div style={{
                    width: 2, height: 36, borderRadius: 2, flexShrink: 0,
                    background: dr,
                  }} />
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)', minWidth: 80, fontFamily: 'Outfit' }}>
                    {tarihYaz(mac.tarih)}
                  </span>
                  <span style={{ flex: 1, fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>
                    {mac.konum || 'Konum belirtilmedi'}
                    <span style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 400, marginLeft: 6 }}>
                      {mac.saat?.slice(0,5)}
                    </span>
                  </span>
                  <DurumBadge durum={mac.durum} />
                  <ChevronRight size={16} color="var(--text-tertiary)" />
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
