// WhatsApp ve genel paylaşım için kadro metni oluşturur
import { mevkiEtiketi } from '../constants/mevkiler'

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function tarihFormatla(tarihStr, saatStr) {
  if (!tarihStr) return ''
  const t = new Date(tarihStr)
  const gun = t.getDate()
  const ay  = AYLAR[t.getMonth()]
  const yil = t.getFullYear()
  return `${gun} ${ay} ${yil}${saatStr ? ` · ${saatStr.slice(0, 5)}` : ''}`
}

function oyuncuSatiri(o, idx) {
  const isim = o.nickname || `${o.ad} ${o.soyad}`
  return `  ${idx + 1}. ${isim} (${mevkiEtiketi(o.mevki)}, ⭐${o.reyting})`
}

/**
 * Kadro paylaşım metni oluşturur.
 * @param {object} mac - Maç objesi
 * @param {Array}  takimAOyunculari - Takım A oyuncuları
 * @param {Array}  takimBOyunculari - Takım B oyuncuları
 * @param {Array}  yedekler - Yedek oyuncuları
 * @param {string} paylasimLinki - Uygulama linki
 * @returns {string} Paylaşım metni
 */
export function paylasimMetniOlustur(mac, takimAOyunculari, takimBOyunculari, yedekler, paylasimLinki) {
  const tarih  = tarihFormatla(mac.tarih, mac.saat)
  const format = `${mac.oyuncu_sayisi}v${mac.oyuncu_sayisi}`
  const konum  = mac.konum || ''

  const reytingA = takimAOyunculari.reduce((t, o) => t + (o.reyting || 0), 0)
  const reytingB = takimBOyunculari.reduce((t, o) => t + (o.reyting || 0), 0)

  let metin = `⚽ *RaySaha Kadro*\n`
  metin += `📅 ${tarih}  |  🏟 ${format}\n`
  if (konum) metin += `📍 ${konum}\n`
  metin += `\n`

  metin += `🔴 *${mac.takim_a_ad || 'Çubuklu'}* (Güç: ${reytingA})\n`
  takimAOyunculari.forEach((o, i) => { metin += oyuncuSatiri(o, i) + '\n' })

  metin += `\n🔵 *${mac.takim_b_ad || 'Beyaz'}* (Güç: ${reytingB})\n`
  takimBOyunculari.forEach((o, i) => { metin += oyuncuSatiri(o, i) + '\n' })

  if (yedekler && yedekler.length > 0) {
    metin += `\n🟡 *Yedekler*\n`
    yedekler.forEach((o, i) => { metin += oyuncuSatiri(o, i) + '\n' })
  }

  metin += `\n🔗 ${paylasimLinki}`

  return metin
}

export function whatsappLinki(metin) {
  return `https://wa.me/?text=${encodeURIComponent(metin)}`
}
