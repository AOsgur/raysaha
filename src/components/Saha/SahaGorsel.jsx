// SVG halısaha çizimi + oyuncu marker'ları
// ViewBox: 0 0 400 600  |  Alan: x=15-385, y=15-585
import { useRef, useState, useCallback } from 'react'
import OyuncuMarker from './OyuncuMarker'
import { getPozisyonlar, mevkiyeGoreSirala } from '../../utils/dizilisler'

// Saha boyutları
const VB_W = 400
const VB_H = 600
const F_L  = 15   // field left
const F_T  = 15   // field top
const F_W  = 370  // field width
const F_H  = 570  // field height

// Yüzde → SVG koordinatı dönüşümü
function pToX(p) { return F_L + (p / 100) * F_W }
function pToY(p) { return F_T + (p / 100) * F_H }

// SVG koordinatı → yüzde dönüşümü
function xToP(x) { return ((x - F_L) / F_W) * 100 }
function yToP(y) { return ((y - F_T) / F_H) * 100 }

// Halı saha SVG çizgilerini oluşturur
function SahaZeminVeLogolar() {
  return (
    <>
      {/* Zemin */}
      <rect width={VB_W} height={VB_H} fill="#0A2E1A" />

      {/* Çim şeritleri */}
      {Array.from({ length: 10 }).map((_, i) => (
        <rect
          key={i}
          x={F_L}
          y={F_T + i * (F_H / 10)}
          width={F_W}
          height={F_H / 10}
          fill={i % 2 === 0 ? '#0D3520' : '#0B3018'}
        />
      ))}

      {/* Dış çerçeve */}
      <rect x={F_L} y={F_T} width={F_W} height={F_H}
        fill="none" stroke="white" strokeWidth={2} />

      {/* Orta çizgi */}
      <line x1={F_L} y1={300} x2={F_L + F_W} y2={300}
        stroke="white" strokeWidth={2} />

      {/* Orta daire */}
      <circle cx={VB_W / 2} cy={300} r={50}
        fill="none" stroke="white" strokeWidth={2} />
      <circle cx={VB_W / 2} cy={300} r={4} fill="white" />

      {/* Üst ceza sahası */}
      <rect x={82} y={F_T} width={236} height={88}
        fill="none" stroke="white" strokeWidth={2} />
      {/* Üst kale alanı */}
      <rect x={138} y={F_T} width={124} height={38}
        fill="none" stroke="white" strokeWidth={2} />
      {/* Üst kale direği */}
      <rect x={155} y={5} width={90} height={12}
        fill="#444" stroke="white" strokeWidth={1.5} rx={2} />

      {/* Alt ceza sahası */}
      <rect x={82} y={F_T + F_H - 88} width={236} height={88}
        fill="none" stroke="white" strokeWidth={2} />
      {/* Alt kale alanı */}
      <rect x={138} y={F_T + F_H - 38} width={124} height={38}
        fill="none" stroke="white" strokeWidth={2} />
      {/* Alt kale direği */}
      <rect x={155} y={F_T + F_H} width={90} height={12}
        fill="#444" stroke="white" strokeWidth={1.5} rx={2} />

      {/* Köşe yayları */}
      {[
        { cx: F_L,       cy: F_T,       start: 0,   end: 90  },
        { cx: F_L + F_W, cy: F_T,       start: 90,  end: 180 },
        { cx: F_L,       cy: F_T + F_H, start: 270, end: 360 },
        { cx: F_L + F_W, cy: F_T + F_H, start: 180, end: 270 },
      ].map(({ cx, cy, start, end }, i) => {
        const r = 12
        const startRad = (start * Math.PI) / 180
        const endRad   = (end   * Math.PI) / 180
        const x1 = cx + r * Math.cos(startRad)
        const y1 = cy + r * Math.sin(startRad)
        const x2 = cx + r * Math.cos(endRad)
        const y2 = cy + r * Math.sin(endRad)
        return (
          <path key={i}
            d={`M${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2}`}
            fill="none" stroke="white" strokeWidth={2}
          />
        )
      })}
    </>
  )
}

export default function SahaGorsel({
  takimA = [],
  takimB = [],
  yedekler = [],
  takimARenk = '#E11D48',
  takimBRenk = '#2563EB',
  takimAAd  = 'Çubuklu',
  takimBAd  = 'Beyaz',
  format = 5,
  dizilisA = '2-2-1',
  dizilisB = '2-2-1',
  gosterFoto = true,
  duzenlenebilir = false,
  pozisyonlar = {},      // { oyuncuId: { x, y } }
  onPozisyonGuncelle,    // (oyuncuId, x, y) => void
  id = 'saha-gorsel',
}) {
  const svgRef = useRef()
  const [suruklenenId, setSuruklenenId] = useState(null)

  // Dizilişe göre koordinatları hesapla
  const koordinatlarA = getPozisyonlar(format, dizilisA, false)
  const koordinatlarB = getPozisyonlar(format, dizilisB, true)

  // Oyuncuları slot mevkilerine göre sırala
  const siraliTakimA = mevkiyeGoreSirala(takimA, koordinatlarA)
  const siraliTakimB = mevkiyeGoreSirala(takimB, koordinatlarB)

  // Oyuncu pozisyonunu hesapla (özel pozisyon varsa onu kullan)
  const oyuncuPozX = (oyuncu, varsayilanKoord) => {
    if (pozisyonlar[oyuncu.id]) return pToX(pozisyonlar[oyuncu.id].x)
    return varsayilanKoord ? pToX(varsayilanKoord.x) : pToX(50)
  }
  const oyuncuPozY = (oyuncu, varsayilanKoord) => {
    if (pozisyonlar[oyuncu.id]) return pToY(pozisyonlar[oyuncu.id].y)
    return varsayilanKoord ? pToY(varsayilanKoord.y) : pToY(50)
  }

  // Sürükleme başlat
  const suruklemeBaşlat = useCallback((oyuncuId, e) => {
    if (!duzenlenebilir || !onPozisyonGuncelle) return
    e.preventDefault()
    setSuruklenenId(oyuncuId)

    const svg = svgRef.current
    const CTM = svg.getScreenCTM()

    const getPoint = (clientX, clientY) => {
      const pt = svg.createSVGPoint()
      pt.x = clientX
      pt.y = clientY
      const svgPt = pt.matrixTransform(CTM.inverse())
      const x = Math.min(100, Math.max(0, xToP(svgPt.x)))
      const y = Math.min(100, Math.max(0, yToP(svgPt.y)))
      return { x, y }
    }

    const onMove = (ev) => {
      const client = ev.touches ? ev.touches[0] : ev
      const { x, y } = getPoint(client.clientX, client.clientY)
      onPozisyonGuncelle(oyuncuId, x, y)
    }

    const onUp = () => {
      setSuruklenenId(null)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onUp)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    document.addEventListener('touchmove', onMove, { passive: false })
    document.addEventListener('touchend', onUp)
  }, [duzenlenebilir, onPozisyonGuncelle])

  return (
    <div id={id} style={{ width: '100%' }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        style={{ width: '100%', maxWidth: 640, display: 'block', margin: '0 auto', borderRadius: 12 }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <SahaZeminVeLogolar />

        {/* Takım etiketleri */}
        <text x={VB_W / 2} y={F_T + 12} textAnchor="middle"
          fill={takimARenk} fontSize={11} fontWeight={700} fontFamily="Outfit">
          {takimAAd}
        </text>
        <text x={VB_W / 2} y={F_T + F_H - 4} textAnchor="middle"
          fill={takimBRenk} fontSize={11} fontWeight={700} fontFamily="Outfit">
          {takimBAd}
        </text>

        {/* Takım A oyuncuları — Çubuklu */}
        {siraliTakimA.map((oyuncu, i) => {
          const koord = koordinatlarA[i]
          return (
            <OyuncuMarker
              key={oyuncu.id}
              oyuncu={oyuncu}
              takimRengi={takimARenk}
              cubuklu={true}
              svgX={oyuncuPozX(oyuncu, koord)}
              svgY={oyuncuPozY(oyuncu, koord)}
              gosterFoto={gosterFoto}
              surus={suruklenenId === oyuncu.id}
              onMouseDown={(e) => suruklemeBaşlat(oyuncu.id, e)}
              onTouchStart={(e) => suruklemeBaşlat(oyuncu.id, e)}
            />
          )
        })}

        {/* Takım B oyuncuları — Beyaz */}
        {siraliTakimB.map((oyuncu, i) => {
          const koord = koordinatlarB[i]
          return (
            <OyuncuMarker
              key={oyuncu.id}
              oyuncu={oyuncu}
              takimRengi={takimBRenk}
              cubuklu={false}
              svgX={oyuncuPozX(oyuncu, koord)}
              svgY={oyuncuPozY(oyuncu, koord)}
              gosterFoto={gosterFoto}
              surus={suruklenenId === oyuncu.id}
              onMouseDown={(e) => suruklemeBaşlat(oyuncu.id, e)}
              onTouchStart={(e) => suruklemeBaşlat(oyuncu.id, e)}
            />
          )
        })}
      </svg>

    </div>
  )
}
