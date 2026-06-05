// Mevki tanımları ve yardımcı fonksiyonlar

export const MEVKILER = [
  { deger: 'kaleci',   etiket: 'Kaleci',    renk: '#EAB308', kisa: 'K' },
  { deger: 'defans',   etiket: 'Defans',    renk: '#3B82F6', kisa: 'D' },
  { deger: 'ortaSaha', etiket: 'Orta Saha', renk: '#22C55E', kisa: 'OS' },
  { deger: 'forvet',   etiket: 'Forvet',    renk: '#EF4444', kisa: 'F' },
]

export const mevkiRengi = (mevki) => {
  const m = MEVKILER.find(x => x.deger === mevki)
  return m ? m.renk : '#94A3B8'
}

export const mevkiEtiketi = (mevki) => {
  const m = MEVKILER.find(x => x.deger === mevki)
  return m ? m.etiket : mevki
}

export const mevkiKisasi = (mevki) => {
  const m = MEVKILER.find(x => x.deger === mevki)
  return m ? m.kisa : '?'
}

export const mevkiBadgeClass = (mevki) => {
  const map = {
    kaleci:   'badge badge-kaleci',
    defans:   'badge badge-defans',
    ortaSaha: 'badge badge-ortaSaha',
    forvet:   'badge badge-forvet',
  }
  return map[mevki] || 'badge'
}

export const DURUM_ETIKETI = {
  planlaniyor:     'Planlanıyor',
  kadrolar_hazir:  'Kadrolar Hazır',
  oynandi:         'Oynandı',
}

export const durumBadgeClass = (durum) => {
  const map = {
    planlaniyor:    'badge durum-planlaniyor',
    kadrolar_hazir: 'badge durum-kadrolar_hazir',
    oynandi:        'badge durum-oynandi',
  }
  return map[durum] || 'badge'
}

// Format seçeneklerine göre varsayılan dizilişler
export const VARSAYILAN_DIZILIS = {
  5: '2-2-1',
  6: '1-2-2-1',
  7: '1-3-2-1',
  8: '1-3-3-1',
}

// Formata göre diziliş seçenekleri
export const DIZILIS_SECENEKLERI = {
  5: ['1-2-2', '2-2-1', '2-1-2', '1-3-1'],
  6: ['1-2-2-1', '1-3-2', '1-2-3'],
  7: ['1-3-2-1', '1-2-3-1', '1-2-2-2'],
  8: ['1-3-3-1', '1-2-4-1', '1-3-2-2'],
}
