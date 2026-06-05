// Saha üzerindeki oyuncu işareti (SVG foreignObject)
import { mevkiRengi } from '../../constants/mevkiler'

function isimHarfleri(ad, soyad) {
  return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase()
}

// Forma simgesi — çubuklu veya düz
// Çubuklu: mavi+siyah dikey çizgi | Beyaz: düz beyaz
// Pattern yerine elle rect şerit çiziyoruz, html2canvas pattern fill'leri foreignObject içinde render etmiyor.
function FormaSimge({ cubuklu, boyut = 26 }) {
  const jerseyPath = 'M7,0.5 C6,2.5 4.5,3.5 2.5,3 L0,5.5 L3.5,7.5 L3.5,19.5 L18.5,19.5 L18.5,7.5 L22,5.5 L19.5,3 C17.5,3.5 16,2.5 15,0.5 C13.5,2.5 12,3.5 11,3.5 C10,3.5 8.5,2.5 7,0.5 Z'
  const collarPath = 'M7,0.5 C7.5,2.5 9,4 11,4 C13,4 14.5,2.5 15,0.5'

  return (
    <svg
      width={boyut}
      height={Math.round(boyut * 20 / 22)}
      viewBox="0 0 22 20"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <path d={jerseyPath} fill="rgba(0,0,0,0.3)" transform="translate(0.5,0.8)" />
      <path d={jerseyPath} fill={cubuklu ? '#0a0a0a' : '#f8f8f8'} />
      {cubuklu && (
        <>
          <rect x="3.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
          <rect x="8.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
          <rect x="13.5" y="3.5" width="2.5" height="16" fill="#1D4ED8" />
        </>
      )}
      <path
        d={jerseyPath}
        fill="none"
        stroke={cubuklu ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'}
        strokeWidth="0.4"
      />
      <path
        d={collarPath}
        fill="none"
        stroke={cubuklu ? '#60A5FA' : 'rgba(0,0,0,0.2)'}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function OyuncuMarker({
  oyuncu,
  takimRengi,
  cubuklu = false,
  svgX,
  svgY,
  gosterFoto,
  kucuk = false,
  surus = false,
  onMouseDown,
  onTouchStart,
}) {
  const boyut   = kucuk ? 32 : 40
  const yariCap = boyut / 2
  const foto    = cubuklu
    ? oyuncu.foto_ic_saha
    : (oyuncu.foto_deplasman || oyuncu.foto_ic_saha)
  const harf    = isimHarfleri(oyuncu.ad, oyuncu.soyad)
  const renk    = mevkiRengi(oyuncu.mevkiOynanan || oyuncu.mevki)
  const isim    = oyuncu.nickname || `${oyuncu.ad} ${oyuncu.soyad?.[0]}.`
  const kisaIsim = isim.length > 11 ? isim.slice(0, 11) + '…' : isim

  const formaBoyut = kucuk ? 18 : 24
  const gosterForma = !gosterFoto || !foto

  // Daire arka plan
  const daireBg = gosterForma
    ? (cubuklu
        ? 'linear-gradient(160deg, #0f0f1a 0%, #1a1a2e 100%)'
        : 'linear-gradient(160deg, #ffffff 0%, #f0f0f0 100%)')
    : renk + '33'

  return (
    <g
      transform={`translate(${svgX - yariCap}, ${svgY - yariCap})`}
      style={{ cursor: surus ? 'grabbing' : 'grab' }}
    >
      <foreignObject width={boyut + 24} height={boyut + 22} x={-12}>
        <div xmlns="http://www.w3.org/1999/xhtml" style={{
          width: boyut + 24,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          userSelect: 'none',
        }}>
          {/* Avatar dairesi */}
          <div style={{
            width: boyut, height: boyut,
            borderRadius: '50%', overflow: 'hidden',
            border: `2.5px solid ${takimRengi}`,
            boxShadow: surus
              ? `0 0 10px ${takimRengi}99`
              : `0 2px 8px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)`,
            background: daireBg,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'box-shadow 0.15s',
            position: 'relative',
          }}>
            {gosterFoto && foto ? (
              <img
                src={foto}
                alt={isim}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                draggable={false}
              />
            ) : (
              /* Forma simgesi */
              <FormaSimge
                renk={takimRengi}
                cubuklu={cubuklu}
                boyut={formaBoyut}
              />
            )}
          </div>

          {/* İsim etiketi */}
          <div style={{
            background: 'rgba(0,0,0,0.82)',
            color: '#fff',
            fontSize: kucuk ? 7 : 9,
            padding: '1px 4px',
            borderRadius: 3,
            whiteSpace: 'nowrap',
            textShadow: '0 1px 2px rgba(0,0,0,0.9)',
            maxWidth: boyut + 20,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontFamily: 'DM Sans, sans-serif',
            fontWeight: 500,
          }}>
            {kisaIsim}
          </div>
        </div>
      </foreignObject>
      {/* Şeffaf overlay — SVG içinde güvenilir event yakalamak için */}
      <rect
        x={-12}
        y={0}
        width={boyut + 24}
        height={boyut + 22}
        fill="transparent"
        style={{ cursor: surus ? 'grabbing' : 'grab' }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      />
    </g>
  )
}
