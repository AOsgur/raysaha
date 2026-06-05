// Diziliş koordinatları – yüzde (%) cinsinden, Takım A (üst yarı) için tanımlı.
// Takım B koordinatları: x aynı kalır, y = 100 - y ile yansıtılır.
// Saha viewBox: 0 0 400 600 | Alan: x=15-385, y=15-585
// Koordinatlar sahaya göre % (x: 0=sol, 100=sağ | y: 0=üst, 100=alt)

export const dizilisler = {
  // ── 5v5 ──────────────────────────────────────────────────────
  5: {
    '1-2-2': [
      { x: 50, y: 8,  mevki: 'kaleci'   }, // kaleci
      { x: 28, y: 26, mevki: 'defans'   }, // sol defans
      { x: 72, y: 26, mevki: 'defans'   }, // sağ defans
      { x: 28, y: 42, mevki: 'forvet'   }, // sol forvet
      { x: 72, y: 42, mevki: 'forvet'   }, // sağ forvet
    ],
    '2-2-1': [
      { x: 50, y: 8,  mevki: 'kaleci'   }, // kaleci
      { x: 50, y: 22, mevki: 'defans'   }, // defans
      { x: 28, y: 34, mevki: 'ortaSaha' }, // sol orta
      { x: 72, y: 34, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 44, mevki: 'forvet'   }, // forvet
    ],
    '2-1-2': [
      { x: 50, y: 8,  mevki: 'kaleci'   }, // kaleci
      { x: 50, y: 22, mevki: 'defans'   }, // defans
      { x: 50, y: 34, mevki: 'ortaSaha' }, // orta saha
      { x: 28, y: 44, mevki: 'forvet'   }, // sol forvet
      { x: 72, y: 44, mevki: 'forvet'   }, // sağ forvet
    ],
    '1-3-1': [
      { x: 50, y: 8,  mevki: 'kaleci'   }, // kaleci
      { x: 20, y: 28, mevki: 'ortaSaha' }, // sol orta
      { x: 50, y: 28, mevki: 'ortaSaha' }, // orta saha
      { x: 80, y: 28, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 44, mevki: 'forvet'   }, // forvet
    ],
  },

  // ── 6v6 ──────────────────────────────────────────────────────
  6: {
    '1-2-2-1': [
      { x: 50, y: 7,  mevki: 'kaleci'   }, // kaleci
      { x: 30, y: 19, mevki: 'defans'   }, // sol defans
      { x: 70, y: 19, mevki: 'defans'   }, // sağ defans
      { x: 30, y: 33, mevki: 'ortaSaha' }, // sol orta
      { x: 70, y: 33, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 44, mevki: 'forvet'   }, // forvet
    ],
    '1-3-2': [
      { x: 50, y: 7,  mevki: 'kaleci'   }, // kaleci
      { x: 18, y: 22, mevki: 'defans'   }, // sol defans
      { x: 50, y: 22, mevki: 'defans'   }, // orta defans
      { x: 82, y: 22, mevki: 'defans'   }, // sağ defans
      { x: 30, y: 38, mevki: 'forvet'   }, // sol forvet
      { x: 70, y: 38, mevki: 'forvet'   }, // sağ forvet
    ],
    '1-2-3': [
      { x: 50, y: 7,  mevki: 'kaleci'   }, // kaleci
      { x: 30, y: 20, mevki: 'defans'   }, // sol defans
      { x: 70, y: 20, mevki: 'defans'   }, // sağ defans
      { x: 18, y: 36, mevki: 'forvet'   }, // sol forvet
      { x: 50, y: 36, mevki: 'forvet'   }, // orta forvet
      { x: 82, y: 36, mevki: 'forvet'   }, // sağ forvet
    ],
  },

  // ── 7v7 ──────────────────────────────────────────────────────
  7: {
    '1-3-2-1': [
      { x: 50, y: 6,  mevki: 'kaleci'   }, // kaleci
      { x: 18, y: 17, mevki: 'defans'   }, // sol defans
      { x: 50, y: 17, mevki: 'defans'   }, // orta defans
      { x: 82, y: 17, mevki: 'defans'   }, // sağ defans
      { x: 30, y: 30, mevki: 'ortaSaha' }, // sol orta
      { x: 70, y: 30, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 43, mevki: 'forvet'   }, // forvet
    ],
    '1-2-3-1': [
      { x: 50, y: 6,  mevki: 'kaleci'   }, // kaleci
      { x: 30, y: 16, mevki: 'defans'   }, // sol defans
      { x: 70, y: 16, mevki: 'defans'   }, // sağ defans
      { x: 18, y: 28, mevki: 'ortaSaha' }, // sol orta
      { x: 50, y: 28, mevki: 'ortaSaha' }, // orta saha
      { x: 82, y: 28, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 43, mevki: 'forvet'   }, // forvet
    ],
    '1-2-2-2': [
      { x: 50, y: 6,  mevki: 'kaleci'   }, // kaleci
      { x: 30, y: 16, mevki: 'defans'   }, // sol defans
      { x: 70, y: 16, mevki: 'defans'   }, // sağ defans
      { x: 30, y: 29, mevki: 'ortaSaha' }, // sol orta
      { x: 70, y: 29, mevki: 'ortaSaha' }, // sağ orta
      { x: 30, y: 43, mevki: 'forvet'   }, // sol forvet
      { x: 70, y: 43, mevki: 'forvet'   }, // sağ forvet
    ],
  },

  // ── 8v8 ──────────────────────────────────────────────────────
  8: {
    '1-3-3-1': [
      { x: 50, y: 5,  mevki: 'kaleci'   }, // kaleci
      { x: 18, y: 16, mevki: 'defans'   }, // sol defans
      { x: 50, y: 16, mevki: 'defans'   }, // orta defans
      { x: 82, y: 16, mevki: 'defans'   }, // sağ defans
      { x: 18, y: 28, mevki: 'ortaSaha' }, // sol orta
      { x: 50, y: 28, mevki: 'ortaSaha' }, // orta saha
      { x: 82, y: 28, mevki: 'ortaSaha' }, // sağ orta
      { x: 50, y: 42, mevki: 'forvet'   }, // forvet
    ],
    '1-2-4-1': [
      { x: 50, y: 5,  mevki: 'kaleci'   }, // kaleci
      { x: 30, y: 15, mevki: 'defans'   }, // sol defans
      { x: 70, y: 15, mevki: 'defans'   }, // sağ defans
      { x: 13, y: 28, mevki: 'ortaSaha' }, // uzak sol orta
      { x: 37, y: 28, mevki: 'ortaSaha' }, // sol orta
      { x: 63, y: 28, mevki: 'ortaSaha' }, // sağ orta
      { x: 87, y: 28, mevki: 'ortaSaha' }, // uzak sağ orta
      { x: 50, y: 42, mevki: 'forvet'   }, // forvet
    ],
    '1-3-2-2': [
      { x: 50, y: 5,  mevki: 'kaleci'   }, // kaleci
      { x: 18, y: 15, mevki: 'defans'   }, // sol defans
      { x: 50, y: 15, mevki: 'defans'   }, // orta defans
      { x: 82, y: 15, mevki: 'defans'   }, // sağ defans
      { x: 30, y: 28, mevki: 'ortaSaha' }, // sol orta
      { x: 70, y: 28, mevki: 'ortaSaha' }, // sağ orta
      { x: 30, y: 42, mevki: 'forvet'   }, // sol forvet
      { x: 70, y: 42, mevki: 'forvet'   }, // sağ forvet
    ],
  },
}

// Belirli bir format ve diziliş için koordinat döner.
// isTeamB=true ise y ekseni yansıtılır (alt yarı).
export function getPozisyonlar(format, dizilis, isTeamB = false) {
  const coords = dizilisler[format]?.[dizilis]
  if (!coords) return []
  if (!isTeamB) return coords
  return coords.map(({ x, y, mevki }) => ({ x, y: 100 - y, mevki }))
}

// Oyuncuları slot mevkilerine göre eşleştirir.
// Her slot için aynı mevkili oyuncu aranır; yoksa kalan ilk oyuncu atanır.
export function mevkiyeGoreSirala(oyuncular, koordinatlar) {
  if (!koordinatlar?.length) return oyuncular
  const kalan = [...oyuncular]
  return koordinatlar.map(koord => {
    const idx = kalan.findIndex(o => (o.mevkiOynanan || o.mevki) === koord.mevki)
    if (idx !== -1) return kalan.splice(idx, 1)[0]
    return kalan.length > 0 ? kalan.splice(0, 1)[0] : null
  }).filter(Boolean)
}
