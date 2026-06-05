// İki ayrı tam saha — her takım kendi sahasında Premier League tarzında
import { useState, useRef, useEffect, useCallback } from 'react'
import OyuncuMarker from './OyuncuMarker'
import { getPozisyonlar, mevkiyeGoreSirala } from '../../utils/dizilisler'
import { VARSAYILAN_DIZILIS } from '../../constants/mevkiler'

const VB_W = 400
const VB_H = 600
const F_L = 15
const F_T = 15
const F_W = 370
const F_H = 570

function pToX(p) { return F_L + (p / 100) * F_W }
function pToY(p) { return F_T + (p / 100) * F_H }

// Yarı saha y (0-50) → tam saha y (GK altta, FW üstte)
function yarimYToTam(y) { return 100 - y * 2 }

function clamp(val, min, max) { return Math.min(Math.max(val, min), max) }

function SahaArka() {
  return (
    <>
      <rect width={VB_W} height={VB_H} fill="#0A2E1A" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={F_L} y={F_T + i * (F_H / 10)} width={F_W} height={F_H / 10}
          fill={i % 2 === 0 ? '#0D3520' : '#0B3018'} />
      ))}
      <rect x={F_L} y={F_T} width={F_W} height={F_H} fill="none" stroke="white" strokeWidth={2} />
      <line x1={F_L} y1={300} x2={F_L + F_W} y2={300} stroke="white" strokeWidth={2} />
      <circle cx={VB_W / 2} cy={300} r={50} fill="none" stroke="white" strokeWidth={2} />
      <circle cx={VB_W / 2} cy={300} r={4} fill="white" />
      {/* Üst kale */}
      <rect x={82} y={F_T} width={236} height={88} fill="none" stroke="white" strokeWidth={2} />
      <rect x={138} y={F_T} width={124} height={38} fill="none" stroke="white" strokeWidth={2} />
      <rect x={155} y={5} width={90} height={12} fill="#333" stroke="white" strokeWidth={1.5} rx={2} />
      {/* Alt kale */}
      <rect x={82} y={F_T + F_H - 88} width={236} height={88} fill="none" stroke="white" strokeWidth={2} />
      <rect x={138} y={F_T + F_H - 38} width={124} height={38} fill="none" stroke="white" strokeWidth={2} />
      <rect x={155} y={F_T + F_H} width={90} height={12} fill="#333" stroke="white" strokeWidth={1.5} rx={2} />
      {/* Köşe yayları */}
      {[
        { cx: F_L, cy: F_T, s: 0, e: 90 },
        { cx: F_L + F_W, cy: F_T, s: 90, e: 180 },
        { cx: F_L, cy: F_T + F_H, s: 270, e: 360 },
        { cx: F_L + F_W, cy: F_T + F_H, s: 180, e: 270 },
      ].map(({ cx, cy, s, e }, i) => {
        const r = 12
        const x1 = cx + r * Math.cos(s * Math.PI / 180)
        const y1 = cy + r * Math.sin(s * Math.PI / 180)
        const x2 = cx + r * Math.cos(e * Math.PI / 180)
        const y2 = cy + r * Math.sin(e * Math.PI / 180)
        return <path key={i} d={`M${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2}`} fill="none" stroke="white" strokeWidth={2} />
      })}
    </>
  )
}

function TekTakimSaha({ oyuncular, renk, ad, cubuklu, dizilis, format, gosterFoto }) {
  const gercekDizilis = dizilis || VARSAYILAN_DIZILIS[format] || '2-2-1'
  const yarimKoord = getPozisyonlar(format, gercekDizilis, false)
  const koordinatlar = yarimKoord.map(k => ({ ...k, y: yarimYToTam(k.y) }))
  const siraliOyuncular = mevkiyeGoreSirala(oyuncular, koordinatlar)

  const [pozisyonOverrides, setPozisyonOverrides] = useState({})
  const [suruklenenId, setSuruklenenId] = useState(null)
  const suruklenenIdRef = useRef(null)
  const svgRef = useRef(null)

  // Dizilis veya format değişince özel pozisyonları sıfırla
  useEffect(() => {
    setPozisyonOverrides({})
  }, [dizilis, format])

  const ekranToSvg = useCallback((clientX, clientY) => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = clientX
    pt.y = clientY
    const svgPt = pt.matrixTransform(svg.getScreenCTM().inverse())
    return {
      x: clamp(svgPt.x, F_L, F_L + F_W),
      y: clamp(svgPt.y, F_T, F_T + F_H),
    }
  }, [])

  useEffect(() => {
    const handleMove = (e) => {
      if (!suruklenenIdRef.current) return
      if (e.cancelable) e.preventDefault()
      const cx = e.touches ? e.touches[0].clientX : e.clientX
      const cy = e.touches ? e.touches[0].clientY : e.clientY
      const pos = ekranToSvg(cx, cy)
      setPozisyonOverrides(prev => ({ ...prev, [suruklenenIdRef.current]: pos }))
    }

    const handleEnd = () => {
      suruklenenIdRef.current = null
      setSuruklenenId(null)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleEnd)
    window.addEventListener('touchmove', handleMove, { passive: false })
    window.addEventListener('touchend', handleEnd)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleEnd)
      window.removeEventListener('touchmove', handleMove)
      window.removeEventListener('touchend', handleEnd)
    }
  }, [ekranToSvg])

  const surukleBasla = useCallback((oyuncuId, clientX, clientY, e) => {
    e.preventDefault()
    suruklenenIdRef.current = oyuncuId
    setSuruklenenId(oyuncuId)
  }, [])

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      style={{ width: '100%', display: 'block', borderRadius: 10 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <SahaArka />

      {/* Takım adı */}
      <text x={VB_W / 2} y={F_T + 14} textAnchor="middle"
        fill={renk} fontSize={13} fontWeight={800} fontFamily="Outfit"
        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
        {ad}
      </text>

      {/* Kaleci tarafı etiketi */}
      <text x={VB_W / 2} y={F_T + F_H - 6} textAnchor="middle"
        fill="rgba(255,255,255,0.3)" fontSize={9} fontFamily="DM Sans">
        Kale
      </text>

      {siraliOyuncular.map((oyuncu, i) => {
        const k = koordinatlar[i]
        if (!k || !oyuncu) return null
        const override = pozisyonOverrides[oyuncu.id]
        const svgX = override ? override.x : pToX(k.x)
        const svgY = override ? override.y : pToY(k.y)
        const isDragging = suruklenenId === oyuncu.id
        return (
          <OyuncuMarker
            key={oyuncu.id}
            oyuncu={oyuncu}
            takimRengi={renk}
            cubuklu={cubuklu}
            svgX={svgX}
            svgY={svgY}
            gosterFoto={gosterFoto}
            surus={isDragging}
            onMouseDown={(e) => surukleBasla(oyuncu.id, e.clientX, e.clientY, e)}
            onTouchStart={(e) => surukleBasla(oyuncu.id, e.touches[0].clientX, e.touches[0].clientY, e)}
          />
        )
      })}
    </svg>
  )
}

export default function IkiSahaGorsel({
  takimA = [],
  takimB = [],
  takimARenk = '#E11D48',
  takimBRenk = '#2563EB',
  takimAAd = 'Çubuklu',
  takimBAd = 'Beyaz',
  format = 5,
  dizilisA = '2-2-1',
  dizilisB = '2-2-1',
  gosterFoto = true,
  id = 'saha-gorsel',
  idA = 'saha-gorsel-a',
  idB = 'saha-gorsel-b',
}) {
  const tekTakimWrapper = {
    flex: 1,
    minWidth: 0,
    background: '#060d0a',
    borderRadius: 12,
    padding: 6,
    boxSizing: 'border-box',
  }
  return (
    <div id={id} style={{
      display: 'flex',
      gap: 10,
      width: '100%',
      background: '#060d0a',
      borderRadius: 14,
      padding: 10,
      boxSizing: 'border-box',
    }}>
      <div id={idA} style={tekTakimWrapper}>
        <TekTakimSaha
          oyuncular={takimA}
          renk={takimARenk}
          ad={takimAAd}
          cubuklu={true}
          dizilis={dizilisA}
          format={format}
          gosterFoto={gosterFoto}
        />
      </div>
      <div id={idB} style={tekTakimWrapper}>
        <TekTakimSaha
          oyuncular={takimB}
          renk={takimBRenk}
          ad={takimBAd}
          cubuklu={false}
          dizilis={dizilisB}
          format={format}
          gosterFoto={gosterFoto}
        />
      </div>
    </div>
  )
}
