import { dizilisler } from './dizilisler'
import { DIZILIS_SECENEKLERI } from '../constants/mevkiler'

// Bir takım için mevki dağılımına en uygun dizilişi seçer
export function enIyiDizilis(takimOyuncular, format) {
  const secenekler = DIZILIS_SECENEKLERI[format] || []
  if (!secenekler.length) return secenekler[0] || ''

  const say = { kaleci: 0, defans: 0, ortaSaha: 0, forvet: 0 }
  takimOyuncular.forEach(o => {
    const m = o.mevkiOynanan || o.mevki
    if (say[m] !== undefined) say[m]++
  })

  let enIyi = secenekler[0]
  let enYuksekEslesme = -1

  for (const dizilis of secenekler) {
    const slotlar = dizilisler[format]?.[dizilis] || []
    const slotSay = { kaleci: 0, defans: 0, ortaSaha: 0, forvet: 0 }
    slotlar.forEach(s => { if (slotSay[s.mevki] !== undefined) slotSay[s.mevki]++ })

    const eslesme = ['kaleci', 'defans', 'ortaSaha', 'forvet']
      .reduce((t, m) => t + Math.min(say[m], slotSay[m]), 0)

    if (eslesme > enYuksekEslesme) {
      enYuksekEslesme = eslesme
      enIyi = dizilis
    }
  }

  return enIyi
}

// İç fonksiyon: verilen ikincil set ile kadro oluşturur
function _calistir(oyuncular, ikincilSet, format) {
  const takimBoyutu = format

  const modifiye = oyuncular.map(o => {
    const ikincil = ikincilSet.has(o.id) && o.mevki2
    return {
      ...o,
      mevkiOynanan:   ikincil ? o.mevki2               : o.mevki,
      reytingOynanan: ikincil ? (o.reyting2 || o.reyting) : o.reyting,
      ikincilPozisyonda: !!ikincil,
    }
  })

  const gruplar = {
    kaleci:   modifiye.filter(o => o.mevkiOynanan === 'kaleci'),
    defans:   modifiye.filter(o => o.mevkiOynanan === 'defans'),
    ortaSaha: modifiye.filter(o => o.mevkiOynanan === 'ortaSaha'),
    forvet:   modifiye.filter(o => o.mevkiOynanan === 'forvet'),
  }

  // Reytinge göre sırala, eşitleri rastgele karıştır
  Object.values(gruplar).forEach(g =>
    g.sort((a, b) => {
      const d = b.reytingOynanan - a.reytingOynanan
      return d !== 0 ? d : Math.random() - 0.5
    })
  )

  // Yılan draft — her grubun başlangıç takımı rastgele
  let takimA = []
  let takimB = []
  for (const grup of Object.values(gruplar)) {
    let siraA = Math.random() > 0.5
    for (const oyuncu of grup) {
      if (siraA) takimA.push(oyuncu)
      else       takimB.push(oyuncu)
      siraA = !siraA
    }
  }

  const yedekler = []
  if (takimA.length > takimBoyutu) yedekler.push(...takimA.splice(takimBoyutu))
  if (takimB.length > takimBoyutu) yedekler.push(...takimB.splice(takimBoyutu))

  // Takımlar eşit boyutta olsun: fazla oyuncuyu yedeklere al
  while (takimA.length > takimB.length) yedekler.push(takimA.pop())
  while (takimB.length > takimA.length) yedekler.push(takimB.pop())

  let reytingA = takimA.reduce((t, o) => t + o.reytingOynanan, 0)
  let reytingB = takimB.reduce((t, o) => t + o.reytingOynanan, 0)
  let fark = Math.abs(reytingA - reytingB)

  // Faz 1: Aynı mevkideki oyuncuları yinelemeli takas et
  let improved = true
  while (improved) {
    improved = false
    for (let i = 0; i < takimA.length; i++) {
      for (let j = 0; j < takimB.length; j++) {
        if (takimA[i].mevkiOynanan !== takimB[j].mevkiOynanan) continue
        const yeniA = reytingA - takimA[i].reytingOynanan + takimB[j].reytingOynanan
        const yeniB = reytingB - takimB[j].reytingOynanan + takimA[i].reytingOynanan
        const yeniFark = Math.abs(yeniA - yeniB)
        if (yeniFark < fark) {
          ;[takimA[i], takimB[j]] = [takimB[j], takimA[i]]
          reytingA = yeniA
          reytingB = yeniB
          fark = yeniFark
          improved = true
        }
      }
    }
  }

  // Faz 2: Hâlâ dengesizse farklı mevkiler arasında da takas dene
  const toplam = reytingA + reytingB
  if (toplam > 0 && fark > toplam * 0.03) {
    improved = true
    while (improved) {
      improved = false
      for (let i = 0; i < takimA.length; i++) {
        for (let j = 0; j < takimB.length; j++) {
          const yeniA = reytingA - takimA[i].reytingOynanan + takimB[j].reytingOynanan
          const yeniB = reytingB - takimB[j].reytingOynanan + takimA[i].reytingOynanan
          const yeniFark = Math.abs(yeniA - yeniB)
          if (yeniFark < fark) {
            ;[takimA[i], takimB[j]] = [takimB[j], takimA[i]]
            reytingA = yeniA
            reytingB = yeniB
            fark = yeniFark
            improved = true
          }
        }
      }
    }
  }

  return { takimA, takimB, yedekler, reytingA, reytingB, fark }
}

export function kadrolariOlustur(oyuncular, format) {
  // Faz 1: Birinci mevki/reyting ile dağıt
  const primary = _calistir(oyuncular, new Set(), format)
  const toplam = primary.reytingA + primary.reytingB
  if (toplam === 0 || primary.fark <= toplam * 0.03) return primary

  // Faz 2: İkinci mevkiyi de kullanarak greedy iyileştir
  const ikincilSet = new Set()
  let best = primary
  for (const o of oyuncular.filter(o => o.mevki2 && o.reyting2)) {
    ikincilSet.add(o.id)
    const deneme = _calistir(oyuncular, ikincilSet, format)
    if (deneme.fark < best.fark) best = deneme
    else ikincilSet.delete(o.id)
  }
  return best
}

export function reytingFarkiYuksekMi(reytingA, reytingB) {
  const toplam = reytingA + reytingB
  if (toplam === 0) return false
  return Math.abs(reytingA - reytingB) > toplam * 0.05
}
