// Wizard Adım 4 – Diziliş ve Saha Görünümü
import { useState } from 'react'
import IkiSahaGorsel from '../Saha/IkiSahaGorsel'
import DizilisSecici from '../Saha/DizilisSecici'
import { useToast } from '../UI/Toast'
import { paylasimMetniOlustur, whatsappLinki } from '../../utils/paylasimMetni'

async function sahaGorseliAl() {
  const el = document.getElementById('saha-gorsel')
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

export default function Adim4Dizilis({
  format, macBilgi, takimA, takimB, yedekler,
  takimAAd, takimBAd, takimARenk, takimBRenk,
  dizilisA, dizilisB, onDizilisGuncelle,
  onGeri, onKaydet, yukleniyor, kaydedildiMacId,
}) {
  const [gosterFoto, setGosterFoto] = useState(true)
  const [gorselYukleniyor, setGorselYukleniyor] = useState(false)
  const { basari, hata: toastHata, bilgi } = useToast()

  const gorselIndir = async () => {
    setGorselYukleniyor(true)
    try {
      const canvas = await sahaGorseliAl()
      const link = document.createElement('a')
      link.download = `raysaha-kadro-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      basari('Görsel indirildi')
    } catch {
      toastHata('Görsel indirme başarısız oldu')
    } finally {
      setGorselYukleniyor(false)
    }
  }

  // Görsel oluşturup Web Share API ile paylaş; desteklenmiyorsa indir
  const whatsappResimPaylas = async () => {
    setGorselYukleniyor(true)
    try {
      const canvas = await sahaGorseliAl()
      canvas.toBlob(async (blob) => {
        const file = new File([blob], 'raysaha-kadro.png', { type: 'image/png' })
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'RaySaha Kadro' })
          } else {
            // Masaüstü fallback: indir + WhatsApp linki aç
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.download = 'raysaha-kadro.png'
            link.href = url
            link.click()
            URL.revokeObjectURL(url)
            if (kaydedildiMacId) {
              const paylasSayfasi = `${window.location.origin}/mac/${kaydedildiMacId}/paylas`
              const mac = { ...macBilgi, oyuncu_sayisi: format, takim_a_ad: takimAAd, takim_b_ad: takimBAd }
              const metin = paylasimMetniOlustur(mac, takimA, takimB, yedekler, paylasSayfasi)
              window.open(whatsappLinki(metin), '_blank')
            }
            basari('Görsel indirildi, WhatsApp\'a link gönderildi')
          }
        } catch {
          toastHata('Paylaşım iptal edildi')
        } finally {
          setGorselYukleniyor(false)
        }
      }, 'image/png')
    } catch {
      toastHata('Görsel oluşturulamadı')
      setGorselYukleniyor(false)
    }
  }

  const linkKopyala = () => {
    if (!kaydedildiMacId) { bilgi('Önce kadroyu kaydedin'); return }
    const link = `${window.location.origin}/mac/${kaydedildiMacId}/paylas`
    navigator.clipboard.writeText(link)
      .then(() => basari('Link kopyalandı!'))
      .catch(() => toastHata('Link kopyalanamadı'))
  }

  // Kaydet ve ardından görseli indir
  const kaydetVeIndir = async () => {
    await onKaydet()
    try {
      const canvas = await sahaGorseliAl()
      const link = document.createElement('a')
      link.download = `raysaha-kadro-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch {
      // Görsel indirme başarısız olsa da kaydetme tamamlandı
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Diziliş seçiciler */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <DizilisSecici
          format={format}
          deger={dizilisA}
          onChange={v => onDizilisGuncelle('A', v)}
          etiket={`${takimAAd} Dizilişi`}
        />
        <DizilisSecici
          format={format}
          deger={dizilisB}
          onChange={v => onDizilisGuncelle('B', v)}
          etiket={`${takimBAd} Dizilişi`}
        />
      </div>

      {/* Toggle */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          className={gosterFoto ? 'btn-secondary' : 'btn-primary'}
          onClick={() => setGosterFoto(!gosterFoto)}
          style={{ padding: '6px 14px', fontSize: 13 }}
        >
          {gosterFoto ? '📷 Fotoğraf' : '🔤 Harfler'}
        </button>
      </div>

      {/* İki Saha görünümü */}
      <IkiSahaGorsel
        takimA={takimA}
        takimB={takimB}
        takimARenk={takimARenk}
        takimBRenk={takimBRenk}
        takimAAd={takimAAd}
        takimBAd={takimBAd}
        format={format}
        dizilisA={dizilisA}
        dizilisB={dizilisB}
        gosterFoto={gosterFoto}
      />

      {/* Aksiyon butonları */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className="btn-primary"
          onClick={kaydetVeIndir}
          disabled={yukleniyor || gorselYukleniyor}
          style={{ minWidth: 160 }}
        >
          {yukleniyor ? '⏳ Kaydediliyor…' : '💾 Kaydet & İndir'}
        </button>
        <button
          className="btn-secondary"
          onClick={gorselIndir}
          disabled={gorselYukleniyor}
          style={{ fontSize: 13 }}
        >
          🖼 Görüntü İndir
        </button>
        <button className="btn-secondary" onClick={linkKopyala} style={{ fontSize: 13 }}>
          🔗 Link Kopyala
        </button>
        <button
          className="btn-secondary"
          onClick={whatsappResimPaylas}
          disabled={gorselYukleniyor}
          style={{ fontSize: 13, color: 'var(--green-success)', borderColor: 'rgba(34,197,94,0.25)' }}
        >
          {gorselYukleniyor ? '⏳…' : '📱 WhatsApp'}
        </button>
      </div>

      {/* Geri butonu */}
      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <button className="btn-secondary" onClick={onGeri}>← Geri</button>
      </div>
    </div>
  )
}
