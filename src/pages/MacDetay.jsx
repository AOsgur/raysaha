// Maç detay sayfası
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMaclar } from '../hooks/useMaclar'
import { useOyuncular } from '../hooks/useOyuncular'
import { useToast } from '../components/UI/Toast'
import IkiSahaGorsel from '../components/Saha/IkiSahaGorsel'
import DizilisSecici from '../components/Saha/DizilisSecici'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import OyuncuForm from '../components/Oyuncu/OyuncuForm'
import { DurumBadge, FormatBadge, MevkiBadge } from '../components/UI/Badge'
import { SayfaYukleniyor } from '../components/UI/LoadingSpinner'
import { paylasimMetniOlustur, whatsappLinki } from '../utils/paylasimMetni'
import { VARSAYILAN_DIZILIS } from '../constants/mevkiler'
import { ArrowLeft, CheckCircle, Link2, MessageCircle, Save, Trash2, MapPin, Image, UserCog, X, Plus, Download, Pencil } from 'lucide-react'

async function sahaGorseliAl(elementId = 'saha-gorsel') {
  const el = document.getElementById(elementId)
  if (!el) throw new Error('Saha görüntüsü bulunamadı')
  const html2canvas = (await import('html2canvas')).default
  const svgEls = [...el.querySelectorAll('svg')]
  const SVG_W = 360, SVG_H = 580
  svgEls.forEach(s => { s.setAttribute('width', SVG_W); s.setAttribute('height', SVG_H) })
  try {
    return await html2canvas(el, {
      backgroundColor: '#060d0a', scale: 2,
      useCORS: true, allowTaint: true,
      scrollX: 0, scrollY: 0,
    })
  } finally {
    svgEls.forEach(s => { s.removeAttribute('width'); s.removeAttribute('height') })
  }
}

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function tarihFormatla(str) {
  if (!str) return ''
  const t = new Date(str)
  return `${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}`
}

export default function MacDetay() {
  const { id }        = useParams()
  const navigate      = useNavigate()
  const { getMacDetay, guncelle, sil, macOyunculariniKaydet } = useMaclar()
  const { oyuncular: tumOyuncular, guncelle: oyuncuyuGuncelle } = useOyuncular()
  const { basari, hata: toastHata } = useToast()

  const [mac, setMac]             = useState(null)
  const [takimA, setTakimA]       = useState([])
  const [takimB, setTakimB]       = useState([])
  const [yedekler, setYedekler]   = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydYukleniyor, setKaydYukleniyor] = useState(false)
  const [silModalAcik, setSilModal] = useState(false)
  const [duzenleModalAcik, setDuzenleModal] = useState(false)
  const [gosterFoto, setGosterFoto] = useState(true)
  const [dizilisA, setDizilisA]   = useState('')
  const [dizilisB, setDizilisB]   = useState('')
  const [havuzArama, setHavuzArama] = useState('')
  const [duzenlenenOyuncu, setDuzenlenenOyuncu] = useState(null)

  useEffect(() => {
    const getir = async () => {
      setYukleniyor(true)
      try {
        const { mac: m, macOyunculari } = await getMacDetay(id)
        setMac(m)
        setDizilisA(m.dizilis_a || VARSAYILAN_DIZILIS[m.oyuncu_sayisi])
        setDizilisB(m.dizilis_b || VARSAYILAN_DIZILIS[m.oyuncu_sayisi])

        const a = [], b = [], y = []
        macOyunculari.forEach(mo => {
          const oyuncu = { ...mo.oyuncu }
          if (mo.takim === 'A') a.push(oyuncu)
          else if (mo.takim === 'B') b.push(oyuncu)
          else y.push(oyuncu)
        })

        setTakimA(a)
        setTakimB(b)
        setYedekler(y)
      } catch (err) {
        toastHata(err.message)
      }
      setYukleniyor(false)
    }
    getir()
  }, [id])

  const durumGuncelle = async (yeniDurum) => {
    try {
      await guncelle(id, { durum: yeniDurum })
      setMac(prev => ({ ...prev, durum: yeniDurum }))
      basari('Durum güncellendi')
    } catch (err) {
      toastHata(err.message)
    }
  }

  const kaydet = async () => {
    setKaydYukleniyor(true)
    try {
      await guncelle(id, { dizilis_a: dizilisA, dizilis_b: dizilisB })
      await macOyunculariniKaydet(id, takimA, takimB, yedekler)
      basari('Kaydedildi')
    } catch (err) {
      toastHata(err.message)
    } finally {
      setKaydYukleniyor(false)
    }
  }

  const silIslem = async () => {
    try {
      await sil(id)
      basari('Maç silindi')
      navigate('/maclar')
    } catch (err) {
      toastHata(err.message)
    }
  }

  const linkKopyala = () => {
    const link = `${window.location.origin}/mac/${id}/paylas`
    navigator.clipboard.writeText(link)
      .then(() => basari('Paylaşım linki kopyalandı!'))
      .catch(() => toastHata('Link kopyalanamadı'))
  }

  const gorselIndir = async (hangi = 'ikisi') => {
    try {
      const targets = hangi === 'a'
        ? [{ id: 'saha-gorsel-a', etiket: mac.takim_a_ad || 'cubuklu' }]
        : hangi === 'b'
          ? [{ id: 'saha-gorsel-b', etiket: mac.takim_b_ad || 'beyaz' }]
          : [{ id: 'saha-gorsel', etiket: 'ikisi' }]
      for (const t of targets) {
        const canvas = await sahaGorseliAl(t.id)
        const link = document.createElement('a')
        const slug = t.etiket.toString().toLowerCase().replace(/\s+/g, '-')
        link.download = `raysaha-kadro-${id}-${slug}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
      }
      basari('Görsel indirildi')
    } catch { toastHata('Görsel indirme başarısız') }
  }

  const whatsappPaylas = async () => {
    try {
      const canvas = await sahaGorseliAl()
      canvas.toBlob(async (blob) => {
        const file = new File([blob], 'raysaha-kadro.png', { type: 'image/png' })
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'RaySaha Kadro' })
          } else {
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.download = 'raysaha-kadro.png'
            a.href = url
            a.click()
            URL.revokeObjectURL(url)
            const paylasSayfasi = `${window.location.origin}/mac/${id}/paylas`
            const metin = paylasimMetniOlustur({ ...mac, oyuncu_sayisi: mac?.oyuncu_sayisi }, takimA, takimB, yedekler, paylasSayfasi)
            window.open(whatsappLinki(metin), '_blank')
            basari('Görsel indirildi, WhatsApp\'a link gönderildi')
          }
        } catch { toastHata('Paylaşım iptal edildi') }
      }, 'image/png')
    } catch { toastHata('Görsel oluşturulamadı') }
  }

  // Maçtaki tüm oyuncu id'leri
  const macOyuncuIdleri = new Set([...takimA, ...takimB].map(o => o.id))

  // Havuzdan filtrelenmiş oyuncular (maçta olmayanlar)
  const havuzOyuncular = tumOyuncular.filter(o =>
    !macOyuncuIdleri.has(o.id) &&
    (havuzArama === '' ||
      `${o.ad} ${o.soyad} ${o.nickname || ''}`.toLowerCase().includes(havuzArama.toLowerCase()))
  )

  const oyuncuCikar = (oyuncuId, takim) => {
    if (takim === 'A') setTakimA(prev => prev.filter(o => o.id !== oyuncuId))
    else setTakimB(prev => prev.filter(o => o.id !== oyuncuId))
  }

  const oyuncuEkle = (oyuncu, takim) => {
    if (takim === 'A') setTakimA(prev => [...prev, oyuncu])
    else setTakimB(prev => [...prev, oyuncu])
  }

  const oyuncuKaydet = async (form) => {
    const guncel = await oyuncuyuGuncelle(duzenlenenOyuncu.id, form)
    const birlestir = o => (o.id === guncel.id ? { ...o, ...guncel } : o)
    setTakimA(prev => prev.map(birlestir))
    setTakimB(prev => prev.map(birlestir))
    setYedekler(prev => prev.map(birlestir))
  }

  if (yukleniyor) return <SayfaYukleniyor />
  if (!mac) return (
    <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-tertiary)' }}>
      <p>Maç bulunamadı.</p>
      <Link to="/maclar" style={{ color: 'var(--green-success)' }}>← Maçlara dön</Link>
    </div>
  )

  return (
    <div className="page-content" style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Üst bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <Link to="/maclar" style={{
            color: 'var(--text-tertiary)', textDecoration: 'none', fontSize: 13,
            display: 'inline-flex', alignItems: 'center', gap: 4,
          }}>
            <ArrowLeft size={14} /> Maçlara dön
          </Link>
          <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 22, color: 'var(--text-primary)', marginTop: 4 }}>
            {tarihFormatla(mac.tarih)} · {mac.saat?.slice(0, 5)}
          </h1>
          {mac.konum && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>
              <MapPin size={13} /> {mac.konum}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <FormatBadge format={mac.oyuncu_sayisi} />
            <DurumBadge durum={mac.durum} />
          </div>
        </div>

        {/* Aksiyon butonları */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {mac.durum !== 'oynandi' && (
            <Button tip="primary" onClick={() => durumGuncelle('oynandi')} kucuk>
              <CheckCircle size={14} /> Oynandı
            </Button>
          )}
          <Button tip="secondary" onClick={() => { setHavuzArama(''); setDuzenleModal(true) }} kucuk>
            <UserCog size={14} /> Kadroyu Düzenle
          </Button>
          <Button
            tip="secondary" onClick={() => gorselIndir('a')} kucuk
            style={{ color: mac.takim_a_renk, borderColor: mac.takim_a_renk + '55' }}
          >
            <Download size={14} /> {mac.takim_a_ad}
          </Button>
          <Button
            tip="secondary" onClick={() => gorselIndir('b')} kucuk
            style={{ color: mac.takim_b_renk, borderColor: mac.takim_b_renk + '55' }}
          >
            <Download size={14} /> {mac.takim_b_ad}
          </Button>
          <Button tip="secondary" onClick={() => gorselIndir('ikisi')} kucuk>
            <Image size={14} /> İkisi
          </Button>
          <Button tip="secondary" onClick={linkKopyala} kucuk>
            <Link2 size={14} /> Link
          </Button>
          <Button
            tip="secondary" onClick={whatsappPaylas} kucuk
            style={{ color: 'var(--green-success)', borderColor: 'rgba(34,197,94,0.25)' }}
          >
            <MessageCircle size={14} /> WhatsApp
          </Button>
          <Button tip="secondary" kucuk onClick={kaydet} yukleniyor={kaydYukleniyor}>
            <Save size={14} /> Kaydet
          </Button>
          <Button tip="danger" kucuk onClick={() => setSilModal(true)}>
            <Trash2 size={14} />
          </Button>
        </div>
      </div>

      {/* Diziliş seçiciler */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <DizilisSecici
          format={mac.oyuncu_sayisi}
          deger={dizilisA}
          onChange={setDizilisA}
          etiket={`${mac.takim_a_ad} Dizilişi`}
        />
        <DizilisSecici
          format={mac.oyuncu_sayisi}
          deger={dizilisB}
          onChange={setDizilisB}
          etiket={`${mac.takim_b_ad} Dizilişi`}
        />
      </div>

      {/* Toggle */}
      <div style={{ marginBottom: 12 }}>
        <button
          className="btn-secondary"
          onClick={() => setGosterFoto(!gosterFoto)}
          style={{ padding: '6px 14px', fontSize: 13 }}
        >
          {gosterFoto ? '📷 Fotoğraf' : '🔤 Harfler'}
        </button>
      </div>

      {/* İki Saha */}
      <IkiSahaGorsel
        takimA={takimA}
        takimB={takimB}
        takimARenk={mac.takim_a_renk}
        takimBRenk={mac.takim_b_renk}
        takimAAd={mac.takim_a_ad}
        takimBAd={mac.takim_b_ad}
        format={mac.oyuncu_sayisi}
        dizilisA={dizilisA}
        dizilisB={dizilisB}
        gosterFoto={gosterFoto}
      />

      {/* Silme modal */}
      <Modal acik={silModalAcik} onKapat={() => setSilModal(false)} baslik="Maçı Sil" genislik={400}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Bu maçı ve kadro bilgilerini silmek istediğinden emin misin?
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button tip="secondary" onClick={() => setSilModal(false)}>İptal</Button>
          <Button tip="danger" onClick={silIslem}>
            <Trash2 size={14} /> Sil
          </Button>
        </div>
      </Modal>

      {/* Kadroyu Düzenle modal */}
      <Modal acik={duzenleModalAcik} onKapat={() => setDuzenleModal(false)} baslik="Kadroyu Düzenle" genislik={700}>
        {/* Mevcut kadrolar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          {[
            { liste: takimA, takim: 'A', renk: mac.takim_a_renk, ad: mac.takim_a_ad },
            { liste: takimB, takim: 'B', renk: mac.takim_b_renk, ad: mac.takim_b_ad },
          ].map(({ liste, takim, renk, ad }) => (
            <div key={takim}>
              <div style={{ fontSize: 12, fontWeight: 700, color: renk, marginBottom: 8 }}>
                {ad} ({liste.length} oyuncu)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {liste.map(o => (
                  <div key={o.id} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 8px', borderRadius: 7,
                    background: 'var(--bg-elevated)',
                    border: `1px solid ${renk}20`,
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: renk + '30', border: `1.5px solid ${renk}60`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: renk, overflow: 'hidden',
                    }}>
                      {o.foto_ic_saha
                        ? <img src={o.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                        : `${o.ad?.[0]}${o.soyad?.[0]}`}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-primary)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {o.nickname || `${o.ad} ${o.soyad}`}
                    </span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, color: renk,
                      background: renk + '18', borderRadius: 4,
                      padding: '1px 5px', flexShrink: 0,
                    }}>
                      {o.reyting}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-tertiary)', flexShrink: 0 }}>
                      {o.mevkiOynanan || o.mevki}
                    </span>
                    <button
                      onClick={() => setDuzenlenenOyuncu(o)}
                      style={{
                        background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)',
                        color: 'var(--gold)', cursor: 'pointer',
                        width: 22, height: 22, borderRadius: 5,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: 0, flexShrink: 0,
                      }}
                      title="Oyuncuyu düzenle"
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      onClick={() => oyuncuCikar(o.id, takim)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--red)', padding: '2px', flexShrink: 0,
                        display: 'flex', alignItems: 'center',
                      }}
                      title="Çıkar"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Oyuncu havuzu */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>
            Oyuncu Havuzu
          </div>
          <input
            placeholder="Oyuncu ara..."
            value={havuzArama}
            onChange={e => setHavuzArama(e.target.value)}
            style={{
              width: '100%', padding: '7px 12px', fontSize: 13,
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              borderRadius: 8, color: 'var(--text-primary)', marginBottom: 10,
              boxSizing: 'border-box',
            }}
          />
          {havuzOyuncular.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: '12px 0' }}>
              {havuzArama ? 'Oyuncu bulunamadı' : 'Tüm oyuncular maçta'}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 260, overflowY: 'auto' }}>
              {havuzOyuncular.map(o => (
                <div key={o.id} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 10px', borderRadius: 8,
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                    background: 'var(--bg-elevated)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', overflow: 'hidden',
                  }}>
                    {o.foto_ic_saha
                      ? <img src={o.foto_ic_saha} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                      : `${o.ad?.[0]}${o.soyad?.[0]}`}
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--text-primary)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {o.nickname || `${o.ad} ${o.soyad}`}
                  </span>
                  <MevkiBadge mevki={o.mevki} />
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 2 }}>{o.reyting}</span>
                  <button
                    onClick={() => oyuncuEkle(o, 'A')}
                    style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 5,
                      background: mac.takim_a_renk + '22', border: `1px solid ${mac.takim_a_renk}55`,
                      color: mac.takim_a_renk, cursor: 'pointer', flexShrink: 0,
                      display: 'flex', alignItems: 'center', gap: 3,
                    }}
                  >
                    <Plus size={11} /> {mac.takim_a_ad}
                  </button>
                  <button
                    onClick={() => oyuncuEkle(o, 'B')}
                    style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 5,
                      background: mac.takim_b_renk + '22', border: `1px solid ${mac.takim_b_renk}55`,
                      color: mac.takim_b_renk, cursor: 'pointer', flexShrink: 0,
                      display: 'flex', alignItems: 'center', gap: 3,
                    }}
                  >
                    <Plus size={11} /> {mac.takim_b_ad}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
          <Button tip="secondary" onClick={() => setDuzenleModal(false)}>Kapat</Button>
          <Button tip="primary" onClick={() => { setDuzenleModal(false); kaydet() }} yukleniyor={kaydYukleniyor}>
            <Save size={14} /> Kaydet
          </Button>
        </div>
      </Modal>

      <OyuncuForm
        acik={!!duzenlenenOyuncu}
        onKapat={() => setDuzenlenenOyuncu(null)}
        oyuncu={duzenlenenOyuncu}
        onKaydet={oyuncuKaydet}
      />
    </div>
  )
}
