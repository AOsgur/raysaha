// Maç oluşturma 4 adımlı wizard – taslak otomatik kaydı ile
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Adim1MacBilgi from './Adim1MacBilgi'
import Adim2OyuncuSec from './Adim2OyuncuSec'
import Adim3KadroOlustur from './Adim3KadroOlustur'
import Adim4Dizilis from './Adim4Dizilis'
import { useOyuncular } from '../../hooks/useOyuncular'
import { useMaclar } from '../../hooks/useMaclar'
import { useToast } from '../UI/Toast'
import { VARSAYILAN_DIZILIS } from '../../constants/mevkiler'
import { Check, RotateCcw, FileEdit } from 'lucide-react'

const TASLAK_KEY = 'raysaha_mac_taslak'

const ADIMLAR = [
  { no: 1, etiket: 'Maç Bilgileri' },
  { no: 2, etiket: 'Oyuncu Seçimi' },
  { no: 3, etiket: 'Kadro Oluşturma' },
  { no: 4, etiket: 'Diziliş & Saha' },
]

const BOS_MAC_BILGI = { tarih: '', saat: '', konum: '', format: null }

function AdimGostergesi({ aktif }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 4 }}>
      {ADIMLAR.map((adim, i) => {
        const tamamlandi = aktif > adim.no
        const aktifAdim  = aktif === adim.no
        return (
          <div key={adim.no} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
                background: tamamlandi
                  ? 'var(--green-button)'
                  : aktifAdim
                    ? 'rgba(212,175,55,0.15)'
                    : 'var(--bg-elevated)',
                color: tamamlandi ? '#fff' : aktifAdim ? 'var(--gold)' : 'var(--text-tertiary)',
                border: aktifAdim
                  ? '2px solid var(--gold)'
                  : tamamlandi
                    ? '2px solid var(--green-success)'
                    : '2px solid var(--border-subtle)',
                boxShadow: aktifAdim ? '0 0 14px rgba(212,175,55,0.25)' : 'none',
                transition: 'all 0.3s',
              }}>
                {tamamlandi ? <Check size={16} strokeWidth={3} /> : adim.no}
              </div>
              <span style={{
                fontSize: 11, whiteSpace: 'nowrap', fontFamily: 'DM Sans',
                color: aktifAdim ? 'var(--gold)' : tamamlandi ? 'var(--text-secondary)' : 'var(--text-tertiary)',
                fontWeight: aktifAdim ? 600 : 400,
              }}>
                {adim.etiket}
              </span>
            </div>
            {i < ADIMLAR.length - 1 && (
              <div style={{
                width: 40, height: 2,
                background: tamamlandi ? 'var(--green-button)' : 'var(--border-subtle)',
                margin: '0 6px', marginBottom: 20,
                transition: 'background 0.3s',
                borderRadius: 2,
              }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function MacWizard() {
  const navigate = useNavigate()
  const { oyuncular, ekle: oyuncuEkle } = useOyuncular()
  const { ekle: macEkle, macOyunculariniKaydet } = useMaclar()
  const { basari, hata: toastHata, bilgi } = useToast()

  const [adim, setAdim] = useState(1)
  const [macBilgi, setMacBilgi] = useState(BOS_MAC_BILGI)
  const [seciliOyuncular, setSeciliOyuncular] = useState([])
  const [takimA,   setTakimA]   = useState([])
  const [takimB,   setTakimB]   = useState([])
  const [yedekler, setYedekler] = useState([])
  const [reytingA, setReytingA] = useState(0)
  const [reytingB, setReytingB] = useState(0)
  const [takimAAd, setTakimAAd] = useState('Çubuklu')
  const [takimBAd, setTakimBAd] = useState('Beyaz')
  const [takimARenk, setTakimARenk] = useState('#E11D48')
  const [takimBRenk, setTakimBRenk] = useState('#2563EB')
  const [dizilisA, setDizilisA] = useState('')
  const [dizilisB, setDizilisB] = useState('')
  const [kaydetYukleniyor, setKaydetYukleniyor] = useState(false)
  const [kaydedildiMacId, setKaydedildiMacId]   = useState(null)

  // Taslak sistemi
  const [taslakVar, setTaslakVar] = useState(false)
  const [taslakTarih, setTaslakTarih] = useState(null)
  const [taslakYuklendi, setTaslakYuklendi] = useState(false)

  // Mount: taslak kontrolü
  useEffect(() => {
    const raw = localStorage.getItem(TASLAK_KEY)
    if (!raw) { setTaslakYuklendi(true); return }
    try {
      const taslak = JSON.parse(raw)
      if (taslak?.macBilgi) {
        setTaslakVar(true)
        setTaslakTarih(taslak.kaydTarihi)
      }
    } catch { localStorage.removeItem(TASLAK_KEY) }
    setTaslakYuklendi(true)
  }, [])

  // State değişince otomatik taslak kaydet
  useEffect(() => {
    if (!taslakYuklendi) return
    if (kaydedildiMacId) return // Başarıyla kaydedildiyse kaydetme
    // Taslak gösterme öncesinde state yoksa da kaydetme
    if (!macBilgi.tarih && !macBilgi.format && seciliOyuncular.length === 0) return

    const taslak = {
      adim, macBilgi, seciliOyuncular,
      takimA, takimB, yedekler,
      reytingA, reytingB,
      takimAAd, takimBAd, takimARenk, takimBRenk,
      dizilisA, dizilisB,
      kaydTarihi: new Date().toISOString(),
    }
    localStorage.setItem(TASLAK_KEY, JSON.stringify(taslak))
  }, [adim, macBilgi, seciliOyuncular, takimA, takimB, yedekler,
      reytingA, reytingB, takimAAd, takimBAd, takimARenk, takimBRenk,
      dizilisA, dizilisB, taslakYuklendi, kaydedildiMacId])

  const taslakYukle = () => {
    const raw = localStorage.getItem(TASLAK_KEY)
    if (!raw) return
    try {
      const t = JSON.parse(raw)
      setAdim(t.adim || 1)
      setMacBilgi(t.macBilgi || BOS_MAC_BILGI)
      setSeciliOyuncular(t.seciliOyuncular || [])
      setTakimA(t.takimA || [])
      setTakimB(t.takimB || [])
      setYedekler(t.yedekler || [])
      setReytingA(t.reytingA || 0)
      setReytingB(t.reytingB || 0)
      setTakimAAd(t.takimAAd || 'Çubuklu')
      setTakimBAd(t.takimBAd || 'Beyaz')
      setTakimARenk(t.takimARenk || '#E11D48')
      setTakimBRenk(t.takimBRenk || '#2563EB')
      setDizilisA(t.dizilisA || '')
      setDizilisB(t.dizilisB || '')
      setTaslakVar(false)
      bilgi('Taslak yüklendi, kaldığın yerden devam ediyorsun.')
    } catch {
      localStorage.removeItem(TASLAK_KEY)
      setTaslakVar(false)
    }
  }

  const taslakSil = () => {
    localStorage.removeItem(TASLAK_KEY)
    setTaslakVar(false)
  }

  const kadroGuncelle = (sonuc) => {
    setTakimA(sonuc.takimA)
    setTakimB(sonuc.takimB)
    setYedekler(sonuc.yedekler)
    setReytingA(sonuc.reytingA)
    setReytingB(sonuc.reytingB)
    if (sonuc.dizilisA) setDizilisA(sonuc.dizilisA)
    if (sonuc.dizilisB) setDizilisB(sonuc.dizilisB)
  }

  const takimlarGuncelle = (yeniA, yeniB, yeniReytingA, yeniReytingB) => {
    setTakimA(yeniA)
    setTakimB(yeniB)
    setReytingA(yeniReytingA)
    setReytingB(yeniReytingB)
  }

  const dizilisGuncelle = (takim, deger) => {
    if (takim === 'A') setDizilisA(deger)
    else setDizilisB(deger)
  }

  const gec2 = () => {
    if (!dizilisA) setDizilisA(VARSAYILAN_DIZILIS[macBilgi.format])
    if (!dizilisB) setDizilisB(VARSAYILAN_DIZILIS[macBilgi.format])
    setAdim(2)
  }

  const kaydet = async () => {
    setKaydetYukleniyor(true)
    try {
      const yeniMac = await macEkle({
        tarih:         macBilgi.tarih,
        saat:          macBilgi.saat,
        konum:         macBilgi.konum,
        oyuncu_sayisi: macBilgi.format,
        dizilis_a:     dizilisA,
        dizilis_b:     dizilisB,
        durum:         'kadrolar_hazir',
        takim_a_ad:    takimAAd,
        takim_b_ad:    takimBAd,
        takim_a_renk:  takimARenk,
        takim_b_renk:  takimBRenk,
      })
      await macOyunculariniKaydet(yeniMac.id, takimA, takimB, yedekler)
      // Taslağı temizle
      localStorage.removeItem(TASLAK_KEY)
      setKaydedildiMacId(yeniMac.id)
      basari('Kadro kaydedildi! 🎉')
      setTimeout(() => navigate(`/mac/${yeniMac.id}`), 1500)
    } catch (err) {
      toastHata(err.message)
    } finally {
      setKaydetYukleniyor(false)
    }
  }

  // Taslak bildirimini formatla
  const taslakTarihFormatla = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return `${d.toLocaleDateString('tr-TR')} ${d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`
  }

  if (!taslakYuklendi) return null

  return (
    <div>
      <h1 style={{
        fontFamily: 'Outfit', fontSize: 24, fontWeight: 800,
        color: 'var(--text-primary)', marginBottom: 8,
      }}>
        Yeni Maç Oluştur
      </h1>

      {/* Taslak banner */}
      {taslakVar && (
        <div style={{
          marginBottom: 16, padding: '12px 16px', borderRadius: 10,
          background: 'rgba(212,175,55,0.08)',
          border: '1px solid rgba(212,175,55,0.3)',
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
        }}>
          <FileEdit size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>
              Yarım kalan taslak var
            </span>
            {taslakTarih && (
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)', marginLeft: 8 }}>
                {taslakTarihFormatla(taslakTarih)}
              </span>
            )}
          </div>
          <button
            onClick={taslakYukle}
            style={{
              padding: '6px 14px', borderRadius: 7, fontSize: 13, fontWeight: 600,
              background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.4)',
              color: 'var(--gold)', cursor: 'pointer',
            }}
          >
            Devam Et
          </button>
          <button
            onClick={taslakSil}
            style={{
              padding: '6px 12px', borderRadius: 7, fontSize: 13,
              background: 'none', border: '1px solid var(--border-subtle)',
              color: 'var(--text-tertiary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <RotateCcw size={12} /> Yeni Başla
          </button>
        </div>
      )}

      <AdimGostergesi aktif={adim} />

      <div className="card" style={{ padding: '24px 20px' }}>
        {adim === 1 && (
          <Adim1MacBilgi veri={macBilgi} onChange={setMacBilgi} onIleri={gec2} />
        )}
        {adim === 2 && (
          <Adim2OyuncuSec
            oyuncular={oyuncular}
            seciliOyuncular={seciliOyuncular}
            format={macBilgi.format}
            onSec={setSeciliOyuncular}
            onGeri={() => setAdim(1)}
            onIleri={() => setAdim(3)}
            onOyuncuEkle={oyuncuEkle}
          />
        )}
        {adim === 3 && (
          <Adim3KadroOlustur
            oyuncular={seciliOyuncular}
            format={macBilgi.format}
            takimA={takimA}
            takimB={takimB}
            yedekler={yedekler}
            takimARenk={takimARenk}
            takimBRenk={takimBRenk}
            takimAAd={takimAAd}
            takimBAd={takimBAd}
            reytingA={reytingA}
            reytingB={reytingB}
            onKadroGuncelle={kadroGuncelle}
            onTakimlarGuncelle={takimlarGuncelle}
            onSeciliOyuncuGuncelle={(guncel) => setSeciliOyuncular(prev =>
              prev.map(o => o.id === guncel.id ? { ...o, ...guncel } : o)
            )}
            onTakimAdGuncelle={(takim, ad) => takim === 'A' ? setTakimAAd(ad) : setTakimBAd(ad)}
            onTakimRenkGuncelle={(takim, renk) => takim === 'A' ? setTakimARenk(renk) : setTakimBRenk(renk)}
            onGeri={() => setAdim(2)}
            onIleri={() => setAdim(4)}
          />
        )}
        {adim === 4 && (
          <Adim4Dizilis
            format={macBilgi.format}
            macBilgi={macBilgi}
            takimA={takimA}
            takimB={takimB}
            yedekler={yedekler}
            takimAAd={takimAAd}
            takimBAd={takimBAd}
            takimARenk={takimARenk}
            takimBRenk={takimBRenk}
            dizilisA={dizilisA}
            dizilisB={dizilisB}
            onDizilisGuncelle={dizilisGuncelle}
            onGeri={() => setAdim(3)}
            onKaydet={kaydet}
            yukleniyor={kaydetYukleniyor}
            kaydedildiMacId={kaydedildiMacId}
          />
        )}
      </div>
    </div>
  )
}
