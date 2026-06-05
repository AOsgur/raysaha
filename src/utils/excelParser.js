// Excel/CSV dosyasını parse edip oyuncu listesine dönüştürür
import * as XLSX from 'xlsx'

// Sütun adından mevki değeri tahmin eder
function mevkiDonustur(deger) {
  if (!deger) return null
  const d = String(deger).toLowerCase().trim()
  if (['k', 'kaleci', 'gk', 'goalkeeper', 'portero'].includes(d)) return 'kaleci'
  if (['d', 'def', 'defans', 'defender', 'defensa'].includes(d)) return 'defans'
  if (['o', 'os', 'orta', 'ortasaha', 'mid', 'midfielder', 'medio'].includes(d)) return 'ortaSaha'
  if (['f', 'fw', 'forvet', 'forward', 'atacante', 'striker'].includes(d)) return 'forvet'
  return null
}

// Bilinen sütun adlarından otomatik eşleştirme yapar
export function otomatikEslesme(sutunlar) {
  const eslesme = {}
  sutunlar.forEach(s => {
    const lower = s.toLowerCase().trim()
    // İkinci mevki/reyting önce kontrol edilmeli (daha spesifik)
    if (['mevki2', 'ikinci mevki', 'mevki 2', 'position2', 'pos2'].some(k => lower === k || lower.includes(k))) {
      eslesme[s] = 'mevki2'
    } else if (['reyting2', 'ikinci reyting', 'reyting 2', 'rating2', 'puan2'].some(k => lower === k || lower.includes(k))) {
      eslesme[s] = 'reyting2'
    } else if (['ad', 'isim', 'name', 'adi', 'adı'].some(k => lower.includes(k))) {
      eslesme[s] = 'ad'
    } else if (['soyad', 'surname', 'lastname', 'soyadı'].some(k => lower.includes(k))) {
      eslesme[s] = 'soyad'
    } else if (['nick', 'nickname', 'takmaad', 'takma'].some(k => lower.includes(k))) {
      eslesme[s] = 'nickname'
    } else if (['mevki', 'pozisyon', 'position', 'role'].some(k => lower.includes(k))) {
      eslesme[s] = 'mevki'
    } else if (['reyting', 'rating', 'puan', 'seviye'].some(k => lower.includes(k))) {
      eslesme[s] = 'reyting'
    } else if (['telefon', 'tel', 'phone', 'gsm'].some(k => lower.includes(k))) {
      eslesme[s] = 'telefon'
    } else if (['notlar', 'not', 'notes', 'açıklama'].some(k => lower.includes(k))) {
      eslesme[s] = 'notlar'
    } else {
      eslesme[s] = '-'
    }
  })
  return eslesme
}

// Excel dosyasını parse eder, sütun adlarını ve satırları döner
export async function excelDosyasiOku(dosya) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' })

        if (json.length < 2) {
          reject(new Error('Dosya boş veya sadece başlık satırı içeriyor'))
          return
        }

        const sutunlar = json[0].map(String)
        const satirlar = json.slice(1).filter(satir => satir.some(h => h !== ''))
        resolve({ sutunlar, satirlar })
      } catch (err) {
        reject(new Error('Dosya okunamadı: ' + err.message))
      }
    }
    reader.onerror = () => reject(new Error('Dosya okuma hatası'))
    reader.readAsArrayBuffer(dosya)
  })
}

// Satırları eşleştirme haritasına göre oyuncu objelerine dönüştürür
export function satirlariDonustur(satirlar, sutunlar, eslesme) {
  const oyuncular = []

  for (const satir of satirlar) {
    const oyuncu = { aktif: true }

    sutunlar.forEach((sutun, idx) => {
      const alan = eslesme[sutun]
      if (!alan || alan === '-') return
      const deger = String(satir[idx] || '').trim()
      if (!deger) return

      if (alan === 'reyting') {
        const sayi = parseInt(deger, 10)
        oyuncu.reyting = isNaN(sayi) ? 50 : Math.min(99, Math.max(1, sayi))
      } else if (alan === 'reyting2') {
        const sayi = parseInt(deger, 10)
        if (!isNaN(sayi)) oyuncu.reyting2 = Math.min(99, Math.max(1, sayi))
      } else if (alan === 'mevki') {
        oyuncu.mevki = mevkiDonustur(deger) || 'ortaSaha'
      } else if (alan === 'mevki2') {
        const m = mevkiDonustur(deger)
        if (m) oyuncu.mevki2 = m
      } else {
        oyuncu[alan] = deger
      }
    })

    // Zorunlu alanlar kontrolü
    if (!oyuncu.ad) continue
    if (!oyuncu.soyad) oyuncu.soyad = '-'
    if (!oyuncu.mevki) oyuncu.mevki = 'ortaSaha'
    if (!oyuncu.reyting) oyuncu.reyting = 50

    oyuncular.push(oyuncu)
  }

  return oyuncular
}
